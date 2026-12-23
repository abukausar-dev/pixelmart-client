"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    ArrowRight,
    CheckCircle2,
    CreditCard,
    Lock,
    ShoppingCart,
    Tag,
    Trash2,
    X,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { AuthGuard } from "@/components/guards/RouteGuards";
import { getEffectivePrice, useStore } from "@/context/StoreContext";

interface CheckoutSummaryResponse {
    success: boolean;
    data: {
        subtotal: number;
        discountAmount: number;
        couponCode: string;
        totalAmount: number;
    };
}

interface CreateSessionResponse {
    success: boolean;
    data: {
        checkoutUrl: string;
        sessionId: string;
        orderId: string;
        orderNumber: string;
    };
}

function CheckoutInner() {
    const { cart, cartSubtotal, removeFromCart } = useStore();

    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState<{
        code: string;
        discountAmount: number;
        subtotal: number;
        totalAmount: number;
    } | null>(null);
    const [validatingCoupon, setValidatingCoupon] = useState(false);
    const [initiatingCheckout, setInitiatingCheckout] = useState(false);

    // Effective summary: use server-validated coupon math if applied, else live cart subtotal
    const subtotal = appliedCoupon ? appliedCoupon.subtotal : cartSubtotal;
    const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
    const finalTotal = appliedCoupon ? appliedCoupon.totalAmount : cartSubtotal;

    const handleRemoveItem = (productId: string) => {
        removeFromCart(productId);
        // Reset applied coupon so totals recalculate cleanly on modified cart
        if (appliedCoupon) {
            setAppliedCoupon(null);
            setCouponInput("");
        }
    };

    const handleApplyCoupon = async (e: React.FormEvent) => {
        e.preventDefault();
        const code = couponInput.trim().toUpperCase();
        if (!code) {
            toast.error("Enter a coupon code to apply.");
            return;
        }
        if (cart.length === 0) return;

        setValidatingCoupon(true);
        try {
            const res = await apiClient<CheckoutSummaryResponse>(
                "/orders/checkout-summary",
                {
                    method: "POST",
                    body: {
                        productIds: cart.map((item) => item._id),
                        couponCode: code,
                    },
                    requireAuth: true,
                }
            );
            setAppliedCoupon({
                code: res.data.couponCode,
                discountAmount: res.data.discountAmount,
                subtotal: res.data.subtotal,
                totalAmount: res.data.totalAmount,
            });
            toast.success(
                `Coupon "${res.data.couponCode}" applied — saved $${res.data.discountAmount.toFixed(
                    2
                )}!`
            );
        } catch (err) {
            setAppliedCoupon(null);
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Coupon could not be applied."
            );
        } finally {
            setValidatingCoupon(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponInput("");
        toast.info("Coupon removed.");
    };

    const handleProceedToPayment = async () => {
        if (cart.length === 0) return;
        setInitiatingCheckout(true);
        try {
            const res = await apiClient<CreateSessionResponse>(
                "/payments/create-checkout-session",
                {
                    method: "POST",
                    body: {
                        productIds: cart.map((item) => item._id),
                        couponCode: appliedCoupon?.code || undefined,
                    },
                    requireAuth: true,
                }
            );

            if (res.data?.checkoutUrl) {
                window.location.assign(res.data.checkoutUrl);
                return;
            }
            throw new Error("Stripe Checkout URL was not returned.");
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : err instanceof Error
                    ? err.message
                    : "Unable to initiate payment."
            );
            setInitiatingCheckout(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            {/* Header */}
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-10 sm:py-12">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                        <Lock className="h-3.5 w-3.5" />
                        Backend-Verified Checkout
                    </span>
                    <h1 className="neo-section-heading mt-3">Your Cart & Checkout</h1>
                    <p className="mt-1.5 text-sm text-slate-700">
                        Review your selected digital products, apply a category coupon,
                        and complete secure Stripe payment.
                    </p>
                </div>
            </section>

            <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
                {cart.length === 0 ? (
                    <div className="neo-card mx-auto max-w-xl bg-white p-10 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#facc15]">
                            <ShoppingCart className="h-7 w-7 text-[#111827]" />
                        </div>
                        <h2 className="font-display text-2xl font-bold text-[#111827]">
                            Your cart is empty
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Browse our curated UI kits, Next.js templates, source code,
                            and creative packages to add items to your cart.
                        </p>
                        <Link href="/explore" className="neo-btn neo-btn-primary mt-6">
                            Explore Marketplace
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                        {/* Left: Cart Items */}
                        <div className="space-y-4 lg:col-span-7">
                            <div className="flex items-center justify-between">
                                <h2 className="font-display text-lg font-bold text-[#111827]">
                                    Digital Assets ({cart.length})
                                </h2>
                                <Link
                                    href="/explore"
                                    className="font-mono-data text-xs font-bold uppercase text-[#4f46e5] hover:underline"
                                >
                                    + Add More Assets
                                </Link>
                            </div>

                            {cart.map((item) => {
                                const price = getEffectivePrice(item);
                                return (
                                    <article
                                        key={item._id}
                                        className="neo-card flex flex-col gap-4 bg-white p-4 sm:flex-row sm:items-center"
                                    >
                                        <Link
                                            href={`/products/${item._id}`}
                                            className="block aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg border-[1.5px] border-[#111827] bg-slate-100 sm:w-36"
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={item.thumbnail}
                                                alt={item.title}
                                                className="h-full w-full object-cover"
                                            />
                                        </Link>

                                        <div className="min-w-0 flex-1">
                                            <span className="font-mono-data text-[10px] font-bold uppercase text-[#4f46e5]">
                                                {item.categoryName} · {item.fileType}
                                            </span>
                                            <Link
                                                href={`/products/${item._id}`}
                                                className="mt-0.5 block truncate font-display text-base font-bold text-[#111827] hover:text-[#4f46e5]"
                                            >
                                                {item.title}
                                            </Link>
                                            <p className="text-xs text-slate-600">
                                                by {item.sellerName} · {item.fileSize}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                                            <span className="font-mono-data text-lg font-bold text-[#111827]">
                                                ${price.toFixed(2)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(item._id)}
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                Remove
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {/* Right: Authoritative Order Summary & Coupon Box */}
                        <div className="lg:col-span-5">
                            <div className="neo-card sticky top-24 bg-white p-6">
                                <h2 className="font-display text-xl font-bold text-[#111827]">
                                    Order Summary
                                </h2>

                                {/* Coupon Form */}
                                <form
                                    onSubmit={handleApplyCoupon}
                                    className="mt-4 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-3.5"
                                >
                                    <label
                                        htmlFor="coupon-code"
                                        className="mb-1.5 flex items-center gap-1.5 font-mono-data text-[11px] font-bold uppercase text-[#111827]"
                                    >
                                        <Tag className="h-3.5 w-3.5 text-[#4f46e5]" />
                                        Have a Category Coupon?
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            id="coupon-code"
                                            type="text"
                                            value={couponInput}
                                            onChange={(e) =>
                                                setCouponInput(
                                                    e.target.value.toUpperCase()
                                                )
                                            }
                                            placeholder="e.g. SAVE10 or PIXEL20"
                                            className="neo-input h-10 flex-1 bg-white font-mono-data text-xs uppercase"
                                        />
                                        <button
                                            type="submit"
                                            disabled={validatingCoupon}
                                            className="neo-btn neo-btn-yellow shrink-0 px-4 py-2 text-xs"
                                        >
                                            {validatingCoupon ? "Checking..." : "Apply"}
                                        </button>
                                    </div>
                                    {appliedCoupon && (
                                        <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#111827] bg-[#2dd4bf]/30 px-2.5 py-1.5 text-xs font-semibold text-[#111827]">
                                            <span className="inline-flex items-center gap-1 font-mono-data">
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                {appliedCoupon.code} applied
                                            </span>
                                            <button
                                                type="button"
                                                onClick={handleRemoveCoupon}
                                                aria-label="Remove coupon"
                                                className="rounded p-0.5 hover:bg-white/60"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    )}
                                </form>

                                {/* Totals */}
                                <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                                    <div className="flex items-center justify-between text-slate-700">
                                        <span>Subtotal</span>
                                        <span className="font-mono-data font-semibold text-[#111827]">
                                            ${subtotal.toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-slate-700">
                                        <span>Applicable Discount</span>
                                        <span className="font-mono-data font-semibold text-emerald-700">
                                            -${discountAmount.toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between border-t-[1.5px] border-[#111827] pt-3 text-base font-bold text-[#111827]">
                                        <span>Final Amount</span>
                                        <span className="font-mono-data text-2xl">
                                            ${finalTotal.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    disabled={initiatingCheckout}
                                    onClick={handleProceedToPayment}
                                    className="neo-btn neo-btn-primary mt-6 w-full py-3.5 text-base"
                                >
                                    <CreditCard className="h-5 w-5" />
                                    {initiatingCheckout
                                        ? "Redirecting to Stripe..."
                                        : `Pay $${finalTotal.toFixed(2)} with Stripe`}
                                </button>

                                <p className="mt-3 text-center font-mono-data text-[11px] text-slate-500">
                                    Secured by Stripe · Instant download unlocked after
                                    server verification
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export function CheckoutClient() {
    return (
        <AuthGuard>
            <CheckoutInner />
        </AuthGuard>
    );
}
