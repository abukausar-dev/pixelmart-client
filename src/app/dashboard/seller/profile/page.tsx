"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BadgeCheck, ExternalLink, Package, Send, Star } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { StatusBadge } from "@/components/dashboard/DashboardPrimitives";
import type { Product } from "@/types/marketplace";

interface SellerProfileMeta {
    _id: string;
    sellerVerification?: {
        isVerified?: boolean;
        badgeStatus?: string;
        proofUrl?: string;
    };
}

export default function SellerProfilePage() {
    const [meta, setMeta] = useState<SellerProfileMeta | null>(null);
    const [approvedProducts, setApprovedProducts] = useState<Product[]>([]);
    const [proofUrl, setProofUrl] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const [meRes, productsRes] = await Promise.all([
                    apiClient<{
                        success: boolean;
                        data: SellerProfileMeta;
                    }>("/users/me", { requireAuth: true }),
                    apiClient<{
                        success: boolean;
                        data: Product[];
                    }>("/products/seller/my-products", { requireAuth: true }),
                ]);
                if (!active) return;
                setMeta(meRes.data);
                if (meRes.data.sellerVerification?.proofUrl) {
                    setProofUrl(meRes.data.sellerVerification.proofUrl);
                }
                const approved = (productsRes.data || []).filter(
                    (p) => p.status === "approved"
                );
                setApprovedProducts(approved);
            } catch {
                // Non-blocking
            }
        };
        void load();
        return () => {
            active = false;
        };
    }, []);

    const handleRequestVerification = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!proofUrl.trim()) {
            toast.error("Please provide a valid portfolio or verification URL.");
            return;
        }
        setSubmitting(true);
        try {
            const res = await apiClient<{
                success: boolean;
                message: string;
                data: SellerProfileMeta["sellerVerification"];
            }>("/users/seller-verification", {
                method: "POST",
                body: { proofUrl: proofUrl.trim() },
                requireAuth: true,
            });
            setMeta((prev) =>
                prev ? { ...prev, sellerVerification: res.data } : prev
            );
            toast.success(res.message || "Verification request submitted!");
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to request verification."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const badgeStatus = meta?.sellerVerification?.badgeStatus || "none";
    const isVerified = Boolean(meta?.sellerVerification?.isVerified);

    return (
        <div className="space-y-8">
            <ProfileEditor
                badge="Seller Profile"
                title="Creator Identity & Settings"
                subtitle="Manage your public creator avatar, contact info, and bio."
            />

            {/* Public Storefront & Verified Creator Badge Request (Opt 4) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="neo-card bg-white p-6">
                    <span className="neo-badge bg-[#facc15] text-[#111827]">
                        Public Storefront
                    </span>
                    <h2 className="mt-3 font-display text-xl font-bold text-[#111827]">
                        View Your Public Creator Page
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600">
                        Share your public PixelMart storefront showing your bio,
                        verified badge, and all approved digital products.
                    </p>
                    {meta?._id && (
                        <Link
                            href={`/sellers/${meta._id}`}
                            className="neo-btn neo-btn-primary mt-5 text-xs"
                        >
                            <ExternalLink className="h-4 w-4" />
                            Open Public Storefront
                        </Link>
                    )}
                </section>

                <section className="neo-card bg-white p-6">
                    <div className="flex items-center justify-between gap-2">
                        <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                            <BadgeCheck className="h-3.5 w-3.5" />
                            Creator Verification
                        </span>
                        <StatusBadge
                            status={isVerified ? "verified" : badgeStatus}
                        />
                    </div>
                    <h2 className="mt-3 font-display text-xl font-bold text-[#111827]">
                        Verified Creator Badge
                    </h2>

                    {isVerified ? (
                        <p className="mt-2 text-sm text-emerald-700 font-semibold">
                            Your storefront is officially verified! Your Mint badge is
                            visible on Featured Creators, product cards, and your public
                            profile.
                        </p>
                    ) : badgeStatus === "pending" ? (
                        <p className="mt-2 text-sm text-slate-600">
                            Your verification proof is currently under Admin review.
                        </p>
                    ) : (
                        <form
                            onSubmit={handleRequestVerification}
                            className="mt-3 space-y-3"
                        >
                            <p className="text-xs text-slate-600">
                                Submit your GitHub, Dribbble, Behance, or studio website
                                URL for Admin verification.
                            </p>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                    type="url"
                                    required
                                    value={proofUrl}
                                    onChange={(e) => setProofUrl(e.target.value)}
                                    placeholder="https://github.com/your-studio"
                                    className="neo-input flex-1"
                                />
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="neo-btn neo-btn-yellow shrink-0 py-2 text-xs"
                                >
                                    <Send className="h-3.5 w-3.5" />
                                    {submitting ? "Sending..." : "Request Badge"}
                                </button>
                            </div>
                        </form>
                    )}
                </section>
            </div>

            {/* Inline Approved Product Listings Preview */}
            <section className="neo-card bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span className="neo-badge bg-[#facc15] text-[#111827]">
                            Live Storefront Catalog
                        </span>
                        <h2 className="mt-2 font-display text-xl font-bold text-[#111827]">
                            My Approved Product Listings ({approvedProducts.length})
                        </h2>
                    </div>
                    <Link
                        href="/dashboard/seller/products"
                        className="neo-btn neo-btn-outline py-1.5 text-xs"
                    >
                        Manage All Products
                    </Link>
                </div>

                {approvedProducts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed border-[#111827]/30 bg-[#f6f4ee] p-8 text-center">
                        <Package className="h-7 w-7 text-slate-500" />
                        <p className="mt-2 text-sm font-semibold text-[#111827]">
                            No approved listings yet
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                            Once an Admin approves your submitted digital products, they
                            will appear live here and on your public storefront.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {approvedProducts.map((prod) => (
                            <Link
                                key={prod._id}
                                href={`/products/${prod._id}`}
                                className="group flex flex-col overflow-hidden rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] transition-transform hover:-translate-y-0.5"
                            >
                                <div className="aspect-[16/9] w-full overflow-hidden border-b-[1.5px] border-[#111827] bg-slate-100">
                                    {prod.thumbnail && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={prod.thumbnail}
                                            alt={prod.title}
                                            className="h-full w-full object-cover"
                                        />
                                    )}
                                </div>
                                <div className="flex flex-1 flex-col p-3.5">
                                    <p className="line-clamp-1 font-display text-sm font-bold text-[#111827] group-hover:text-[#4f46e5]">
                                        {prod.title}
                                    </p>
                                    <p className="mt-1 font-mono-data text-[11px] text-slate-600">
                                        {prod.categoryName} · {prod.fileType}
                                    </p>
                                    <div className="mt-auto flex items-center justify-between pt-3 font-mono-data text-xs font-bold text-[#111827]">
                                        <span>
                                            $
                                            {(prod.discountPrice || prod.price).toFixed(
                                                2
                                            )}
                                        </span>
                                        <span className="inline-flex items-center gap-2 text-[11px] text-slate-600">
                                            <span>{prod.totalSales} sales</span>
                                            <span className="inline-flex items-center gap-0.5 text-[#111827]">
                                                <Star className="h-3 w-3 fill-[#facc15]" />
                                                {prod.averageRating > 0
                                                    ? prod.averageRating.toFixed(1)
                                                    : "New"}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
