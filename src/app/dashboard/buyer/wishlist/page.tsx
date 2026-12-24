"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Heart, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { DashboardHeader } from "@/components/dashboard/DashboardPrimitives";
import { ProductCard } from "@/components/shared/ProductCard";
import type { Product } from "@/types/marketplace";

export default function BuyerWishlistPage() {
    const [items, setItems] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<{ success: boolean; data: Product[] }>(
                    "/users/wishlist",
                    { requireAuth: true }
                );
                if (active) setItems(res.data || []);
            } catch {
                // Handled gracefully during session transitions
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void load();
        return () => {
            active = false;
        };
    }, []);

    const handleRemove = async (productId: string) => {
        try {
            await apiClient(`/users/wishlist/${productId}`, {
                method: "DELETE",
                requireAuth: true,
            });
            setItems((prev) => prev.filter((item) => item._id !== productId));
            toast.info("Removed from wishlist.");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to remove item."
            );
        }
    };

    return (
        <div>
            <DashboardHeader
                badge="Saved Assets"
                title="My Wishlist"
                subtitle="Digital products you bookmarked for later purchase."
            />

            {isLoading ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div
                            key={i}
                            className="neo-card h-80 animate-pulse bg-white"
                        />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="neo-card bg-white p-12 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]">
                        <Heart className="h-7 w-7 text-[#111827]" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#111827]">
                        Your wishlist is empty
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Click the Wishlist button on any product details page to save it
                        here.
                    </p>
                    <Link href="/explore" className="neo-btn neo-btn-primary mt-5">
                        Browse Marketplace
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((product) => (
                        <div key={product._id} className="flex flex-col gap-2">
                            <ProductCard product={product} />
                            <button
                                type="button"
                                onClick={() => handleRemove(product._id)}
                                className="neo-btn neo-btn-outline w-full py-2 text-xs text-red-600"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Remove from Wishlist
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
