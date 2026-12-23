"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Download,
    Loader2,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { AuthGuard } from "@/components/guards/RouteGuards";
import { useStore } from "@/context/StoreContext";

interface VerifyResponse {
    success: boolean;
    message?: string;
    data?: {
        paymentStatus: string;
        transactionId: string;
        order?: {
            _id: string;
            orderNumber: string;
            totalAmount: number;
            items: Array<{
                productId: string;
                title: string;
                grossAmount: number;
            }>;
        };
    };
}

function PaymentSuccessInner() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id") || "";
    const { clearCart } = useStore();

    const [status, setStatus] = useState<"verifying" | "verified" | "error">(
        sessionId ? "verifying" : "error"
    );
    const [errorMsg, setErrorMsg] = useState<string>(
        sessionId ? "" : "Missing Stripe session ID in callback URL."
    );
    const [result, setResult] = useState<VerifyResponse["data"] | null>(null);

    useEffect(() => {
        if (!sessionId) return;
        let active = true;

        const verify = async () => {
            try {
                const res = await apiClient<VerifyResponse>(
                    "/payments/verify-session",
                    {
                        method: "POST",
                        body: { sessionId },
                        requireAuth: true,
                    }
                );
                if (!active) return;

                if (res.success && res.data?.paymentStatus === "paid") {
                    setResult(res.data);
                    setStatus("verified");
                    clearCart();
                } else {
                    setErrorMsg(
                        res.message || "Payment verification could not confirm payment."
                    );
                    setStatus("error");
                }
            } catch (err) {
                if (!active) return;
                setErrorMsg(
                    err instanceof Error
                        ? err.message
                        : "Unable to verify payment with server."
                );
                setStatus("error");
            }
        };

        void verify();
        return () => {
            active = false;
        };
    }, [sessionId, clearCart]);

    return (
        <div className="bg-archival-grid flex min-h-[75vh] items-center justify-center px-4 py-14">
            <div className="neo-card w-full max-w-xl bg-white p-8 text-center sm:p-10">
                {status === "verifying" ? (
                    <div className="flex flex-col items-center gap-4 py-6">
                        <Loader2 className="h-12 w-12 animate-spin text-[#4f46e5]" />
                        <h1 className="font-display text-2xl font-bold text-[#111827]">
                            Verifying Your Payment
                        </h1>
                        <p className="text-sm text-slate-600">
                            Confirming your transaction directly with Stripe and unlocking
                            your digital downloads...
                        </p>
                    </div>
                ) : status === "verified" && result ? (
                    <div>
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-[1.5px] border-[#111827] bg-[#2dd4bf] shadow-[4px_4px_0px_#111827]">
                            <CheckCircle2 className="h-8 w-8 text-[#111827]" />
                        </div>
                        <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                            Payment Verified
                        </span>
                        <h1 className="mt-3 font-display text-3xl font-bold text-[#111827]">
                            Thank You for Your Order!
                        </h1>
                        <p className="mt-2 text-sm text-slate-600">
                            Your digital assets are now unlocked and ready to download
                            from your Buyer Dashboard.
                        </p>

                        <div className="mt-6 space-y-2 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-4 text-left text-xs">
                            <div className="flex justify-between">
                                <span className="font-mono-data uppercase text-slate-500">
                                    Order Number
                                </span>
                                <span className="font-mono-data font-bold text-[#111827]">
                                    {result.order?.orderNumber || "Confirmed"}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="font-mono-data uppercase text-slate-500">
                                    Transaction ID
                                </span>
                                <span className="truncate font-mono-data font-bold text-[#111827]">
                                    {result.transactionId}
                                </span>
                            </div>
                            {result.order && (
                                <div className="flex justify-between border-t border-slate-300 pt-2 text-sm">
                                    <span className="font-bold text-[#111827]">
                                        Total Paid
                                    </span>
                                    <span className="font-mono-data font-bold text-[#111827]">
                                        ${result.order.totalAmount.toFixed(2)}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href="/dashboard/buyer/purchases"
                                className="neo-btn neo-btn-primary"
                            >
                                <Download className="h-4 w-4" />
                                Go to My Purchases
                            </Link>
                            <Link href="/explore" className="neo-btn neo-btn-outline">
                                Continue Exploring
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]">
                            <AlertTriangle className="h-7 w-7 text-[#111827]" />
                        </div>
                        <h1 className="font-display text-2xl font-bold text-[#111827]">
                            Verification Issue
                        </h1>
                        <p className="mt-2 text-sm text-slate-600">{errorMsg}</p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <Link href="/checkout" className="neo-btn neo-btn-primary">
                                Return to Checkout
                            </Link>
                            <Link
                                href="/dashboard/buyer/purchases"
                                className="neo-btn neo-btn-outline"
                            >
                                Check My Purchases
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export function PaymentSuccessClient() {
    return (
        <AuthGuard>
            <PaymentSuccessInner />
        </AuthGuard>
    );
}
