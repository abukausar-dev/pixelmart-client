"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, Star } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { DashboardHeader } from "@/components/dashboard/DashboardPrimitives";
import type { Product, ReviewItem } from "@/types/marketplace";

export default function SellerReviewsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [selectedProduct, setSelectedProduct] = useState("all");
    const [selectedRating, setSelectedRating] = useState("all");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const loadProducts = async () => {
            try {
                const res = await apiClient<{ success: boolean; data: Product[] }>(
                    "/products/seller/my-products",
                    { requireAuth: true }
                );
                if (active) setProducts(res.data || []);
            } catch {
                // Non-blocking
            }
        };
        void loadProducts();
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;
        const loadReviews = async () => {
            try {
                const params = new URLSearchParams();
                if (selectedProduct !== "all") params.set("productId", selectedProduct);
                if (selectedRating !== "all") params.set("rating", selectedRating);
                const res = await apiClient<{ success: boolean; data: ReviewItem[] }>(
                    `/reviews/seller/my-product-reviews?${params.toString()}`,
                    { requireAuth: true }
                );
                if (active) setReviews(res.data || []);
            } catch {
                // Handled gracefully
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void loadReviews();
        return () => {
            active = false;
        };
    }, [selectedProduct, selectedRating]);

    return (
        <div>
            <DashboardHeader
                badge="Customer Feedback (Read-Only)"
                title="Product Reviews"
                subtitle="Filter verified customer reviews across your listings. Sellers cannot edit or delete buyer feedback."
            />

            {/* Filter Bar */}
            <div className="neo-card mb-6 flex flex-wrap items-center gap-4 bg-white p-4">
                <div className="min-w-[200px] flex-1">
                    <label className="font-mono-data mb-1 block text-[11px] font-bold uppercase text-slate-500">
                        Filter by Product
                    </label>
                    <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="neo-input h-10"
                    >
                        <option value="all">All My Products</option>
                        {products.map((p) => (
                            <option key={p._id} value={p._id}>
                                {p.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="w-44">
                    <label className="font-mono-data mb-1 block text-[11px] font-bold uppercase text-slate-500">
                        Filter by Rating
                    </label>
                    <select
                        value={selectedRating}
                        onChange={(e) => setSelectedRating(e.target.value)}
                        className="neo-input h-10"
                    >
                        <option value="all">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                    </select>
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="neo-card h-36 animate-pulse bg-white" />
                    <div className="neo-card h-36 animate-pulse bg-white" />
                </div>
            ) : reviews.length === 0 ? (
                <div className="neo-card bg-white p-12 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#a78bfa]">
                        <MessageSquare className="h-7 w-7 text-[#111827]" />
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#111827]">
                        No matching reviews found
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Verified purchaser reviews on your products will appear here.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {reviews.map((rev) => (
                        <article key={rev._id} className="neo-card bg-white p-5">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="font-display text-sm font-bold text-[#111827]">
                                        {rev.product?.title || "Product"}
                                    </p>
                                    <p className="text-xs text-slate-600">
                                        by{" "}
                                        <span className="font-semibold text-[#111827]">
                                            {rev.buyerName}
                                        </span>{" "}
                                        · {new Date(rev.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`h-4 w-4 ${
                                                i < rev.rating
                                                    ? "fill-[#facc15] text-[#111827]"
                                                    : "text-slate-300"
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                &ldquo;{rev.comment}&rdquo;
                            </p>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
