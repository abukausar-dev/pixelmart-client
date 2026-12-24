"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BadgeCheck, ExternalLink, Send } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { StatusBadge } from "@/components/dashboard/DashboardPrimitives";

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
    const [proofUrl, setProofUrl] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<{
                    success: boolean;
                    data: SellerProfileMeta;
                }>("/users/me", { requireAuth: true });
                if (!active) return;
                setMeta(res.data);
                if (res.data.sellerVerification?.proofUrl) {
                    setProofUrl(res.data.sellerVerification.proofUrl);
                }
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
        </div>
    );
}
