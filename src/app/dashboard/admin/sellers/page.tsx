"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    BadgeCheck,
    CheckCircle2,
    ExternalLink,
    X,
    XCircle,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";

interface SellerApplicant {
    _id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    sellerApplication?: {
        storeName?: string;
        description?: string;
        portfolioUrl?: string;
        status?: string;
        rejectionReason?: string;
        appliedAt?: string;
    };
    sellerVerification?: {
        isVerified?: boolean;
        badgeStatus?: string;
        proofUrl?: string;
    };
}

export default function AdminSellersPage() {
    const [applicants, setApplicants] = useState<SellerApplicant[]>([]);
    const [statusFilter, setStatusFilter] = useState("pending");
    const [isLoading, setIsLoading] = useState(true);
    const [busyId, setBusyId] = useState<string | null>(null);

    // Reject modal state
    const [rejectTarget, setRejectTarget] = useState<SellerApplicant | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const refreshList = useCallback(async () => {
        try {
            const res = await apiClient<{
                success: boolean;
                data: SellerApplicant[];
            }>(`/users/admin/seller-applications?status=${statusFilter}&limit=25`, {
                requireAuth: true,
            });
            setApplicants(res.data || []);
        } catch {
            // Handled gracefully
        } finally {
            setIsLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        let active = true;
        const init = async () => {
            try {
                const res = await apiClient<{
                    success: boolean;
                    data: SellerApplicant[];
                }>(`/users/admin/seller-applications?status=${statusFilter}&limit=25`, {
                    requireAuth: true,
                });
                if (active) setApplicants(res.data || []);
            } catch {
                // Handled gracefully
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void init();
        return () => {
            active = false;
        };
    }, [statusFilter]);

    const handleApprove = async (userId: string) => {
        setBusyId(userId);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/users/admin/seller-applications/${userId}`,
                {
                    method: "PATCH",
                    body: { status: "approved" },
                    requireAuth: true,
                }
            );
            toast.success(res.message || "Seller approved and role upgraded!");
            await refreshList();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to approve seller."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleRejectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectTarget) return;
        if (rejectionReason.trim().length < 5) {
            toast.error("Please provide a rejection reason (min 5 characters).");
            return;
        }
        setBusyId(rejectTarget._id);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/users/admin/seller-applications/${rejectTarget._id}`,
                {
                    method: "PATCH",
                    body: {
                        status: "rejected",
                        rejectionReason: rejectionReason.trim(),
                    },
                    requireAuth: true,
                }
            );
            toast.success(res.message || "Application rejected.");
            setRejectTarget(null);
            setRejectionReason("");
            await refreshList();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to reject application."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleVerificationDecision = async (
        userId: string,
        status: "verified" | "rejected"
    ) => {
        setBusyId(userId);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/users/admin/seller-verification/${userId}`,
                {
                    method: "PATCH",
                    body: { status },
                    requireAuth: true,
                }
            );
            toast.success(res.message);
            await refreshList();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to update verification badge."
            );
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div>
            <DashboardHeader
                badge="Creator Onboarding"
                title="Seller Applications & Verification"
                subtitle="Approve new sellers (atomically updating their role to seller) and review Verified Creator badge requests."
            />

            {/* Status Tabs */}
            <div className="mb-6 flex flex-wrap gap-2">
                {["pending", "approved", "rejected", "all"].map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        onClick={() => setStatusFilter(tab)}
                        className={`neo-btn py-2 text-xs uppercase ${
                            statusFilter === tab
                                ? "neo-btn-yellow"
                                : "neo-btn-outline"
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="neo-card h-64 animate-pulse bg-white" />
            ) : applicants.length === 0 ? (
                <div className="neo-card bg-white p-12 text-center text-sm text-slate-600">
                    No {statusFilter === "all" ? "" : statusFilter} seller applications
                    found.
                </div>
            ) : (
                <div className="space-y-4">
                    {applicants.map((app) => {
                        const sa = app.sellerApplication;
                        const sv = app.sellerVerification;
                        return (
                            <article
                                key={app._id}
                                className="neo-card bg-white p-5 sm:p-6"
                            >
                                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                                {sa?.storeName || app.name}
                                            </h2>
                                            <StatusBadge
                                                status={sa?.status || "pending"}
                                            />
                                            {sv?.isVerified && (
                                                <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                                    <BadgeCheck className="h-3.5 w-3.5" />
                                                    Verified
                                                </span>
                                            )}
                                        </div>
                                        <p className="font-mono-data text-xs text-slate-600">
                                            {app.name} ({app.email}) · Current Role:{" "}
                                            <span className="font-bold uppercase text-[#111827]">
                                                {app.role}
                                            </span>
                                        </p>
                                        {sa?.description && (
                                            <p className="max-w-2xl text-sm text-slate-700">
                                                {sa.description}
                                            </p>
                                        )}
                                        {sa?.portfolioUrl && (
                                            <a
                                                href={sa.portfolioUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 font-mono-data text-xs font-bold text-[#4f46e5] hover:underline"
                                            >
                                                <ExternalLink className="h-3.5 w-3.5" />
                                                Portfolio Link
                                            </a>
                                        )}
                                        {sa?.rejectionReason && (
                                            <p className="text-xs font-semibold text-red-700">
                                                Rejection reason: {sa.rejectionReason}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {sa?.status === "pending" && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={busyId === app._id}
                                                    onClick={() => handleApprove(app._id)}
                                                    className="neo-btn bg-[#2dd4bf] px-4 py-2 text-xs text-[#111827]"
                                                >
                                                    <CheckCircle2 className="h-4 w-4" />
                                                    Approve Seller
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busyId === app._id}
                                                    onClick={() => setRejectTarget(app)}
                                                    className="neo-btn bg-[#ff6b6b] px-4 py-2 text-xs text-[#111827]"
                                                >
                                                    <XCircle className="h-4 w-4" />
                                                    Reject
                                                </button>
                                            </>
                                        )}

                                        {app.role === "seller" &&
                                            sv?.badgeStatus === "pending" && (
                                                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#111827] bg-[#f6f4ee] p-2.5 text-xs">
                                                    <a
                                                        href={sv.proofUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="font-mono-data font-bold text-[#4f46e5] underline"
                                                    >
                                                        View Badge Proof
                                                    </a>
                                                    <button
                                                        type="button"
                                                        disabled={busyId === app._id}
                                                        onClick={() =>
                                                            handleVerificationDecision(
                                                                app._id,
                                                                "verified"
                                                            )
                                                        }
                                                        className="neo-btn bg-[#2dd4bf] px-3 py-1 text-xs text-[#111827]"
                                                    >
                                                        Grant Badge
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={busyId === app._id}
                                                        onClick={() =>
                                                            handleVerificationDecision(
                                                                app._id,
                                                                "rejected"
                                                            )
                                                        }
                                                        className="neo-btn bg-[#ff6b6b] px-3 py-1 text-xs text-[#111827]"
                                                    >
                                                        Decline
                                                    </button>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Reject Application Modal */}
            {rejectTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <form
                        onSubmit={handleRejectSubmit}
                        className="neo-card w-full max-w-md space-y-4 bg-white p-6"
                    >
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                Reject Seller Application
                            </h2>
                            <button
                                type="button"
                                onClick={() => setRejectTarget(null)}
                                className="neo-btn neo-btn-outline p-1.5"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="text-xs text-slate-600">
                            Provide clear feedback for{" "}
                            <span className="font-bold text-[#111827]">
                                {rejectTarget.name}
                            </span>{" "}
                            so they know what to improve before reapplying.
                        </p>
                        <textarea
                            rows={3}
                            required
                            minLength={5}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="e.g. Please attach a valid portfolio link showcasing your digital assets."
                            className="neo-input h-auto min-h-[90px] py-2.5"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setRejectTarget(null)}
                                className="neo-btn neo-btn-outline py-2 text-xs"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={busyId === rejectTarget._id}
                                className="neo-btn bg-[#ff6b6b] py-2 text-xs text-[#111827]"
                            >
                                Confirm Rejection
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
