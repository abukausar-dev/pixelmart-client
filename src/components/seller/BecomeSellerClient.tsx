"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Globe,
    LayoutDashboard,
    ShieldCheck,
    Sparkles,
    Store,
    TrendingUp,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { AuthGuard } from "@/components/guards/RouteGuards";

interface SellerApplication {
    storeName?: string;
    storeSlug?: string;
    description?: string;
    portfolioUrl?: string;
    status: "none" | "pending" | "approved" | "rejected";
    rejectionReason?: string;
    appliedAt?: string;
    reviewedAt?: string | null;
}

interface ApplicationResponse {
    success: boolean;
    data: {
        role: "buyer" | "seller" | "admin";
        sellerApplication: SellerApplication;
    };
}

function BecomeSellerInner() {
    const [role, setRole] = useState<"buyer" | "seller" | "admin">("buyer");
    const [application, setApplication] = useState<SellerApplication>({
        status: "none",
    });
    const [isLoading, setIsLoading] = useState(true);

    // Form fields
    const [storeName, setStoreName] = useState("");
    const [description, setDescription] = useState("");
    const [portfolioUrl, setPortfolioUrl] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;

        const fetchStatus = async () => {
            try {
                const res = await apiClient<ApplicationResponse>(
                    "/users/seller-application",
                    { requireAuth: true }
                );
                if (!active) return;
                setRole(res.data.role);
                const app = res.data.sellerApplication || { status: "none" };
                setApplication(app);
                if (app.storeName) setStoreName(app.storeName);
                if (app.description) setDescription(app.description);
                if (app.portfolioUrl) setPortfolioUrl(app.portfolioUrl);
            } catch (err) {
                if (!active) return;
                toast.error(
                    err instanceof Error
                        ? err.message
                        : "Unable to load your seller application status."
                );
            } finally {
                if (active) setIsLoading(false);
            }
        };

        void fetchStatus();
        return () => {
            active = false;
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (storeName.trim().length < 2) {
            toast.error("Store name must be at least 2 characters.");
            return;
        }
        if (description.trim().length < 15) {
            toast.error("Please provide a store description of at least 15 characters.");
            return;
        }

        setSubmitting(true);
        try {
            const res = await apiClient<{
                success: boolean;
                message: string;
                data: SellerApplication;
            }>("/users/seller-application", {
                method: "POST",
                body: {
                    storeName: storeName.trim(),
                    description: description.trim(),
                    portfolioUrl: portfolioUrl.trim(),
                },
                requireAuth: true,
            });
            setApplication(res.data);
            toast.success(
                res.message || "Seller application submitted for admin review!"
            );
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to submit seller application."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            {/* Editorial Header */}
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-12 sm:py-16">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <span className="neo-badge bg-[#facc15] text-[#111827]">
                        <Sparkles className="h-3.5 w-3.5" />
                        Creator Program
                    </span>
                    <h1 className="neo-section-heading mt-3">
                        Become a PixelMart Seller
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
                        Launch your independent digital storefront, publish vetted assets,
                        and keep 90% of every verified sale with real-time earnings
                        analytics.
                    </p>
                </div>
            </section>

            <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Left: Benefits */}
                    <div className="space-y-4 lg:col-span-5">
                        <div className="neo-card bg-white p-5">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#facc15]">
                                <TrendingUp className="h-5 w-5 text-[#111827]" />
                            </div>
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                90% Creator Payouts
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Transparent 10% platform commission covering secure
                                hosting, payment verification, and private download
                                delivery.
                            </p>
                        </div>

                        <div className="neo-card bg-white p-5">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#2dd4bf]">
                                <ShieldCheck className="h-5 w-5 text-[#111827]" />
                            </div>
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                Verified Creator Badge
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Once approved, request your Verified Creator badge to
                                stand out across Featured Creators and product pages.
                            </p>
                        </div>

                        <div className="neo-card bg-white p-5">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#a78bfa]">
                                <Store className="h-5 w-5 text-[#111827]" />
                            </div>
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                Dedicated Seller Dashboard
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Manage products, track monthly sales charts, ship version
                                updates, and read verified customer feedback in one place.
                            </p>
                        </div>
                    </div>

                    {/* Right: Live Application Status or Form */}
                    <div className="lg:col-span-7">
                        {isLoading ? (
                            <div className="neo-card h-80 animate-pulse bg-white p-8" />
                        ) : role === "seller" || role === "admin" ? (
                            <div className="neo-card bg-white p-8">
                                <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    {role === "admin" ? "Administrator Account" : "Approved Seller"}
                                </span>
                                <h2 className="mt-4 font-display text-2xl font-bold text-[#111827]">
                                    {role === "admin"
                                        ? "You have full Admin access"
                                        : "Your Creator Store is Live!"}
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {role === "admin"
                                        ? "Administrators review incoming seller applications and moderate catalog listings from the Admin Dashboard."
                                        : "Your seller application has been approved. Head over to your Seller Dashboard to publish products and track earnings."}
                                </p>
                                <Link
                                    href={`/dashboard/${role}`}
                                    className="neo-btn neo-btn-yellow mt-6"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                    Go to {role === "admin" ? "Admin" : "Seller"} Dashboard
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        ) : application.status === "pending" ? (
                            <div className="neo-card bg-white p-8">
                                <span className="neo-badge bg-[#facc15] text-[#111827]">
                                    <Clock className="h-3.5 w-3.5" />
                                    Status: Pending Admin Review
                                </span>
                                <h2 className="mt-4 font-display text-2xl font-bold text-[#111827]">
                                    Application Under Review
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    Our moderation team is reviewing your storefront
                                    application. Once approved, your account role will
                                    automatically upgrade to Seller.
                                </p>

                                <div className="mt-6 space-y-3 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-4 text-sm">
                                    <div>
                                        <span className="font-mono-data text-[11px] font-bold uppercase text-slate-500">
                                            Store Name
                                        </span>
                                        <p className="font-bold text-[#111827]">
                                            {application.storeName}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="font-mono-data text-[11px] font-bold uppercase text-slate-500">
                                            Description
                                        </span>
                                        <p className="text-slate-700">
                                            {application.description}
                                        </p>
                                    </div>
                                    {application.portfolioUrl && (
                                        <div>
                                            <span className="font-mono-data text-[11px] font-bold uppercase text-slate-500">
                                                Portfolio URL
                                            </span>
                                            <p className="truncate font-mono-data text-xs text-[#4f46e5]">
                                                {application.portfolioUrl}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="neo-card bg-white p-6 sm:p-8">
                                {application.status === "rejected" && (
                                    <div className="mb-6 rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]/20 p-4">
                                        <div className="flex items-center gap-2 font-mono-data text-xs font-bold uppercase text-[#111827]">
                                            <AlertCircle className="h-4 w-4 text-red-700" />
                                            Previous Application Rejected
                                        </div>
                                        <p className="mt-1.5 text-sm text-[#111827]">
                                            <span className="font-bold">Reason: </span>
                                            {application.rejectionReason ||
                                                "Please update your store details and portfolio link before reapplying."}
                                        </p>
                                    </div>
                                )}

                                <h2 className="font-display text-2xl font-bold text-[#111827]">
                                    {application.status === "rejected"
                                        ? "Update & Resubmit Application"
                                        : "Apply for a Creator Account"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Tell us about your studio and the digital products you
                                    plan to publish.
                                </p>

                                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                                    <div>
                                        <label
                                            htmlFor="storeName"
                                            className="mb-1.5 block text-sm font-bold text-[#111827]"
                                        >
                                            Store / Studio Name *
                                        </label>
                                        <input
                                            id="storeName"
                                            type="text"
                                            required
                                            minLength={2}
                                            maxLength={80}
                                            value={storeName}
                                            onChange={(e) => setStoreName(e.target.value)}
                                            placeholder="e.g. Nova Design Studio"
                                            className="neo-input"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="storeDescription"
                                            className="mb-1.5 block text-sm font-bold text-[#111827]"
                                        >
                                            Store Description *
                                        </label>
                                        <textarea
                                            id="storeDescription"
                                            required
                                            rows={4}
                                            minLength={15}
                                            maxLength={1000}
                                            value={description}
                                            onChange={(e) =>
                                                setDescription(e.target.value)
                                            }
                                            placeholder="Describe your digital products (UI kits, Next.js templates, icons, guides) and your experience..."
                                            className="neo-input h-auto min-h-[110px] py-2.5"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="portfolioUrl"
                                            className="mb-1.5 block text-sm font-bold text-[#111827]"
                                        >
                                            Portfolio / GitHub / Dribbble URL (Optional)
                                        </label>
                                        <div className="relative">
                                            <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                            <input
                                                id="portfolioUrl"
                                                type="url"
                                                value={portfolioUrl}
                                                onChange={(e) =>
                                                    setPortfolioUrl(e.target.value)
                                                }
                                                placeholder="https://github.com/your-studio"
                                                className="neo-input pl-9"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="neo-btn neo-btn-primary w-full py-3 text-base"
                                    >
                                        {submitting
                                            ? "Submitting Application..."
                                            : "Submit Seller Application"}
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export function BecomeSellerClient() {
    return (
        <AuthGuard>
            <BecomeSellerInner />
        </AuthGuard>
    );
}
