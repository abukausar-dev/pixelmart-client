"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    Search,
    ShieldAlert,
    Star,
    X,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";
import type { PaginationMeta, ReviewItem } from "@/types/marketplace";

export default function AdminReviewsPage() {
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [q, setQ] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState<PaginationMeta>({
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
        pageSize: 10,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [busyId, setBusyId] = useState<string | null>(null);

    const [moderateTarget, setModerateTarget] = useState<ReviewItem | null>(null);
    const [moderationReason, setModerationReason] = useState("");

    const refreshReviews = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (q) params.set("q", q);
            if (statusFilter !== "all") params.set("status", statusFilter);
            params.set("page", String(page));
            params.set("limit", "10");

            const res = await apiClient<{
                success: boolean;
                data: ReviewItem[];
                meta: PaginationMeta;
            }>(`/reviews/admin/all?${params.toString()}`, {
                requireAuth: true,
            });
            setReviews(res.data || []);
            if (res.meta) setMeta(res.meta);
        } catch {
            // Handled gracefully
        } finally {
            setIsLoading(false);
        }
    }, [q, statusFilter, page]);

    useEffect(() => {
        let active = true;
        const init = async () => {
            try {
                const params = new URLSearchParams();
                if (q) params.set("q", q);
                if (statusFilter !== "all") params.set("status", statusFilter);
                params.set("page", String(page));
                params.set("limit", "10");

                const res = await apiClient<{
                    success: boolean;
                    data: ReviewItem[];
                    meta: PaginationMeta;
                }>(`/reviews/admin/all?${params.toString()}`, {
                    requireAuth: true,
                });
                if (!active) return;
                setReviews(res.data || []);
                if (res.meta) setMeta(res.meta);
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
    }, [q, statusFilter, page]);

    const handleModerate = async (
        reviewId: string,
        isHidden: boolean,
        reason?: string
    ) => {
        setBusyId(reviewId);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/reviews/admin/${reviewId}/moderate`,
                {
                    method: "PATCH",
                    body: {
                        isHidden,
                        ...(reason ? { moderationReason: reason } : {}),
                    },
                    requireAuth: true,
                }
            );
            toast.success(res.message);
            await refreshReviews();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Moderation action failed."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleHideSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!moderateTarget) return;
        if (moderationReason.trim().length < 5) {
            toast.error("Mandatory moderation reason must be at least 5 characters.");
            return;
        }
        await handleModerate(moderateTarget._id, true, moderationReason.trim());
        setModerateTarget(null);
        setModerationReason("");
    };

    return (
        <div>
            <DashboardHeader
                badge="Trust & Safety"
                title="Review Moderation"
                subtitle="Remove policy-violating reviews with a mandatory moderation reason (automatically recalculates product ratings)."
            />

            <div className="neo-card mb-6 flex flex-wrap items-center gap-3 bg-white p-4">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setPage(1);
                        setQ(searchInput.trim());
                    }}
                    className="flex min-w-[220px] flex-1 gap-2"
                >
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by reviewer name or comment..."
                        className="neo-input h-10 flex-1"
                    />
                    <button
                        type="submit"
                        className="neo-btn neo-btn-yellow px-4 py-2 text-xs"
                    >
                        <Search className="h-4 w-4" />
                        Search
                    </button>
                </form>

                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter by visibility"
                    className="neo-input h-10 w-40"
                >
                    <option value="all">All Reviews</option>
                    <option value="active">Active (Visible)</option>
                    <option value="hidden">Removed (Hidden)</option>
                </select>
            </div>

            {isLoading ? (
                <div className="neo-card h-72 animate-pulse bg-white" />
            ) : (
                <div className="neo-card overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="border-b-[1.5px] border-[#111827] bg-[#f6f4ee] font-mono-data text-[11px] uppercase text-[#111827]">
                                <tr>
                                    <th className="px-4 py-3">Reviewer</th>
                                    <th className="px-4 py-3">Product</th>
                                    <th className="px-4 py-3">Rating</th>
                                    <th className="px-4 py-3">Comment</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {reviews.map((rev) => (
                                    <tr key={rev._id} className="hover:bg-[#f6f4ee]/60">
                                        <td className="px-4 py-3 font-semibold text-[#111827]">
                                            {rev.buyerName}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-700">
                                            {rev.product?.title || rev.productId.slice(-6)}
                                        </td>
                                        <td className="px-4 py-3 font-mono-data font-bold">
                                            <span className="inline-flex items-center gap-1">
                                                <Star className="h-3.5 w-3.5 fill-[#facc15] text-[#111827]" />
                                                {rev.rating}
                                            </span>
                                        </td>
                                        <td className="max-w-xs px-4 py-3 text-xs text-slate-700">
                                            <p className="line-clamp-2">{rev.comment}</p>
                                            {rev.isHidden && rev.moderationReason && (
                                                <p className="mt-1 font-semibold text-red-600">
                                                    Reason: {rev.moderationReason}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {new Date(rev.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge
                                                status={rev.isHidden ? "blocked" : "active"}
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {rev.isHidden ? (
                                                <button
                                                    type="button"
                                                    disabled={busyId === rev._id}
                                                    onClick={() =>
                                                        handleModerate(rev._id, false)
                                                    }
                                                    className="neo-btn bg-[#2dd4bf] px-2.5 py-1 text-xs text-[#111827]"
                                                >
                                                    <RotateCcw className="h-3.5 w-3.5" />
                                                    Restore
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={busyId === rev._id}
                                                    onClick={() => setModerateTarget(rev)}
                                                    className="neo-btn bg-[#ff6b6b] px-2.5 py-1 text-xs text-[#111827]"
                                                >
                                                    <ShieldAlert className="h-3.5 w-3.5" />
                                                    Remove
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-3 text-xs">
                        <span className="font-mono-data font-bold text-slate-600">
                            Page {meta.currentPage} of {meta.totalPages} ({meta.totalCount}{" "}
                            reviews)
                        </span>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="neo-btn neo-btn-outline px-3 py-1.5 text-xs"
                            >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                Prev
                            </button>
                            <button
                                type="button"
                                disabled={page >= meta.totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="neo-btn neo-btn-outline px-3 py-1.5 text-xs"
                            >
                                Next
                                <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Mandatory Moderation Reason Modal */}
            {moderateTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <form
                        onSubmit={handleHideSubmit}
                        className="neo-card w-full max-w-md space-y-4 bg-white p-6"
                    >
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                Remove Violating Review
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModerateTarget(null)}
                                className="neo-btn neo-btn-outline p-1.5"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="text-xs text-slate-600">
                            Enter a mandatory moderation reason for hiding{" "}
                            <span className="font-bold text-[#111827]">
                                {moderateTarget.buyerName}&apos;s
                            </span>{" "}
                            review:
                        </p>
                        <textarea
                            rows={3}
                            required
                            minLength={5}
                            value={moderationReason}
                            onChange={(e) => setModerationReason(e.target.value)}
                            placeholder="e.g. Contains spam links or violates community guidelines."
                            className="neo-input h-auto min-h-[90px] py-2.5"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setModerateTarget(null)}
                                className="neo-btn neo-btn-outline py-2 text-xs"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={busyId === moderateTarget._id}
                                className="neo-btn bg-[#ff6b6b] py-2 text-xs text-[#111827]"
                            >
                                Confirm Removal
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
