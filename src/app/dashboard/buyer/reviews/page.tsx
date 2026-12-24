"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { DashboardHeader } from "@/components/dashboard/DashboardPrimitives";
import type { ReviewItem } from "@/types/marketplace";

interface PaidPurchaseItem {
    productId: string;
    title: string;
}

interface OrderRecord {
    paymentStatus: string;
    items: PaidPurchaseItem[];
}

export default function BuyerReviewsPage() {
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [purchasedProducts, setPurchasedProducts] = useState<PaidPurchaseItem[]>(
        []
    );
    const [isLoading, setIsLoading] = useState(true);

    // Create / Edit state
    const [activeProductId, setActiveProductId] = useState<string>("");
    const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const refreshData = useCallback(async () => {
        try {
            const [revRes, orderRes] = await Promise.all([
                apiClient<{ success: boolean; data: ReviewItem[] }>(
                    "/reviews/my-reviews",
                    { requireAuth: true }
                ),
                apiClient<{ success: boolean; data: OrderRecord[] }>(
                    "/orders/my-purchases",
                    { requireAuth: true }
                ),
            ]);

            setReviews(revRes.data || []);
            const paidItemsMap = new Map<string, PaidPurchaseItem>();
            (orderRes.data || [])
                .filter((o) => o.paymentStatus === "paid")
                .forEach((o) => {
                    o.items.forEach((item) => {
                        if (!paidItemsMap.has(item.productId)) {
                            paidItemsMap.set(item.productId, item);
                        }
                    });
                });
            setPurchasedProducts(Array.from(paidItemsMap.values()));
        } catch {
            // Handled gracefully during session transitions
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        const init = async () => {
            try {
                const [revRes, orderRes] = await Promise.all([
                    apiClient<{ success: boolean; data: ReviewItem[] }>(
                        "/reviews/my-reviews",
                        { requireAuth: true }
                    ),
                    apiClient<{ success: boolean; data: OrderRecord[] }>(
                        "/orders/my-purchases",
                        { requireAuth: true }
                    ),
                ]);
                if (!active) return;

                setReviews(revRes.data || []);
                const paidItemsMap = new Map<string, PaidPurchaseItem>();
                (orderRes.data || [])
                    .filter((o) => o.paymentStatus === "paid")
                    .forEach((o) => {
                        o.items.forEach((item) => {
                            if (!paidItemsMap.has(item.productId)) {
                                paidItemsMap.set(item.productId, item);
                            }
                        });
                    });
                setPurchasedProducts(Array.from(paidItemsMap.values()));
            } catch {
                // Handled gracefully during session transitions
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void init();
        return () => {
            active = false;
        };
    }, []);

    const unreviewedPurchases = useMemo(() => {
        const reviewedIds = new Set(reviews.map((r) => r.productId));
        return purchasedProducts.filter((p) => !reviewedIds.has(p.productId));
    }, [reviews, purchasedProducts]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (comment.trim().length < 5) {
            toast.error("Review comment must be at least 5 characters.");
            return;
        }
        setSubmitting(true);
        try {
            if (editingReviewId) {
                await apiClient(`/reviews/${editingReviewId}`, {
                    method: "PATCH",
                    body: { rating, comment: comment.trim() },
                    requireAuth: true,
                });
                toast.success("Review updated!");
            } else {
                if (!activeProductId) {
                    toast.error("Select a purchased product to review.");
                    setSubmitting(false);
                    return;
                }
                await apiClient("/reviews", {
                    method: "POST",
                    body: {
                        productId: activeProductId,
                        rating,
                        comment: comment.trim(),
                    },
                    requireAuth: true,
                });
                toast.success("Verified review published!");
            }

            setEditingReviewId(null);
            setActiveProductId("");
            setRating(5);
            setComment("");
            await refreshData();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to save review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (reviewId: string) => {
        try {
            await apiClient(`/reviews/${reviewId}`, {
                method: "DELETE",
                requireAuth: true,
            });
            toast.success("Review deleted.");
            await refreshData();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to delete review."
            );
        }
    };

    return (
        <div>
            <DashboardHeader
                badge="My Reviews"
                title="Verified Customer Reviews"
                subtitle="Create, update, or delete reviews for digital products you have purchased."
            />

            {/* Create or Edit Form */}
            {(editingReviewId || unreviewedPurchases.length > 0) && (
                <form
                    onSubmit={handleSubmit}
                    className="neo-card mb-8 space-y-4 bg-white p-6"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#111827]">
                            <Plus className="h-4 w-4 text-[#4f46e5]" />
                            {editingReviewId
                                ? "Edit Your Review"
                                : "Review a Purchased Product"}
                        </h2>

                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    aria-label={`Rate ${star} stars`}
                                >
                                    <Star
                                        className={`h-5 w-5 ${
                                            star <= rating
                                                ? "fill-[#facc15] text-[#111827]"
                                                : "text-slate-300"
                                        }`}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {!editingReviewId && (
                        <div>
                            <label
                                htmlFor="review-product"
                                className="mb-1.5 block text-xs font-bold uppercase text-slate-600"
                            >
                                Select Purchased Product
                            </label>
                            <select
                                id="review-product"
                                value={activeProductId}
                                onChange={(e) => setActiveProductId(e.target.value)}
                                className="neo-input"
                                required
                            >
                                <option value="">Choose a product...</option>
                                {unreviewedPurchases.map((p) => (
                                    <option key={p.productId} value={p.productId}>
                                        {p.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <textarea
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share what you liked about this digital product..."
                        className="neo-input h-auto min-h-[90px] py-2.5"
                    />

                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="neo-btn neo-btn-primary py-2 text-xs"
                        >
                            {submitting
                                ? "Saving..."
                                : editingReviewId
                                ? "Update Review"
                                : "Publish Review"}
                        </button>
                        {editingReviewId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingReviewId(null);
                                    setComment("");
                                    setRating(5);
                                }}
                                className="neo-btn neo-btn-outline py-2 text-xs"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            )}

            {/* Existing Reviews */}
            {isLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="neo-card h-36 animate-pulse bg-white" />
                    <div className="neo-card h-36 animate-pulse bg-white" />
                </div>
            ) : reviews.length === 0 ? (
                <div className="neo-card bg-white p-10 text-center">
                    <p className="font-display text-lg font-bold text-[#111827]">
                        No reviews published yet
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        Purchase a digital product to leave your first verified review.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {reviews.map((rev) => (
                        <article key={rev._id} className="neo-card bg-white p-5">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <Link
                                        href={`/products/${rev.productId}`}
                                        className="font-display text-base font-bold text-[#111827] hover:text-[#4f46e5]"
                                    >
                                        {rev.product?.title || "Digital Product"}
                                    </Link>
                                    <p className="font-mono-data text-[11px] text-slate-500">
                                        {new Date(rev.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-0.5">
                                    {Array.from({ length: 5 }).map((_, idx) => (
                                        <Star
                                            key={idx}
                                            className={`h-4 w-4 ${
                                                idx < rev.rating
                                                    ? "fill-[#facc15] text-[#111827]"
                                                    : "text-slate-300"
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                {rev.comment}
                            </p>

                            {rev.isHidden ? (
                                <p className="mt-3 rounded-lg bg-[#ff6b6b]/20 px-3 py-1.5 text-xs font-semibold text-red-700">
                                    Moderated by Admin: {rev.moderationReason}
                                </p>
                            ) : (
                                <div className="mt-4 flex items-center gap-3 border-t border-slate-200 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingReviewId(rev._id);
                                            setRating(rev.rating);
                                            setComment(rev.comment);
                                        }}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4f46e5] hover:underline"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(rev._id)}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Delete
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
