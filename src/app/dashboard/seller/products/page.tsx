"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    AlertCircle,
    Archive,
    ExternalLink,
    Package,
    Pencil,
    PlusCircle,
    Star,
    Trash2,
    X,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";
import { ProductForm } from "@/components/seller/ProductForm";
import type { Product } from "@/types/marketplace";

export default function SellerMyProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const refreshProducts = useCallback(async () => {
        try {
            const res = await apiClient<{ success: boolean; data: Product[] }>(
                "/products/seller/my-products",
                { requireAuth: true }
            );
            setProducts(res.data || []);
        } catch {
            // Handled gracefully
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        const init = async () => {
            try {
                const res = await apiClient<{ success: boolean; data: Product[] }>(
                    "/products/seller/my-products",
                    { requireAuth: true }
                );
                if (active) setProducts(res.data || []);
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
    }, []);

    const handleArchive = async (productId: string, title: string) => {
        const confirmed = window.confirm(
            `Archive "${title}"? It will be hidden from the public marketplace while preserving Buyer access.`
        );
        if (!confirmed) return;

        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/products/${productId}?mode=archive`,
                {
                    method: "DELETE",
                    requireAuth: true,
                }
            );
            toast.success(res.message || "Product archived.");
            await refreshProducts();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to archive product."
            );
        }
    };

    const handleDelete = async (productId: string, title: string) => {
        const confirmed = window.confirm(
            `Delete or archive "${title}"? Products with existing paid orders will be safely archived.`
        );
        if (!confirmed) return;

        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/products/${productId}`,
                {
                    method: "DELETE",
                    requireAuth: true,
                }
            );
            toast.success(res.message || "Product removed.");
            await refreshProducts();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to delete product."
            );
        }
    };

    return (
        <div>
            <DashboardHeader
                badge="My Products"
                title="Manage Your Digital Catalog"
                subtitle="Track approval status, read Admin rejection feedback, edit listings, or archive products."
                action={
                    <Link
                        href="/dashboard/seller/products/add"
                        className="neo-btn neo-btn-primary text-xs"
                    >
                        <PlusCircle className="h-4 w-4" />
                        Add Product
                    </Link>
                }
            />

            {isLoading ? (
                <div className="neo-card h-64 animate-pulse bg-white" />
            ) : products.length === 0 ? (
                <div className="neo-card bg-white p-12 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#facc15]">
                        <Package className="h-7 w-7 text-[#111827]" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#111827]">
                        No products published yet
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Submit your first digital product to start earning 90% per sale.
                    </p>
                    <Link
                        href="/dashboard/seller/products/add"
                        className="neo-btn neo-btn-primary mt-5"
                    >
                        <PlusCircle className="h-4 w-4" />
                        Add Your First Product
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {products.map((prod) => (
                        <article
                            key={prod._id}
                            className="neo-card overflow-hidden bg-white p-5"
                        >
                            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                <div className="flex items-start gap-4">
                                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border-[1.5px] border-[#111827] bg-slate-100">
                                        {prod.thumbnail && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={prod.thumbnail}
                                                alt={prod.title}
                                                className="h-full w-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="font-display text-base font-bold text-[#111827]">
                                                {prod.title}
                                            </h2>
                                            <StatusBadge status={prod.status} />
                                        </div>
                                        <p className="mt-1 font-mono-data text-xs text-slate-600">
                                            {prod.categoryName} · {prod.fileType} ·
                                            Created{" "}
                                            {new Date(
                                                prod.createdAt
                                            ).toLocaleDateString()}
                                        </p>
                                        <div className="mt-2 flex flex-wrap items-center gap-4 font-mono-data text-xs font-bold text-[#111827]">
                                            <span>
                                                $
                                                {(
                                                    prod.discountPrice || prod.price
                                                ).toFixed(2)}
                                                {prod.discountPrice && (
                                                    <span className="ml-1 font-normal text-slate-400 line-through">
                                                        ${prod.price.toFixed(2)}
                                                    </span>
                                                )}
                                            </span>
                                            <span>{prod.totalSales} sales</span>
                                            <span className="inline-flex items-center gap-1">
                                                <Star className="h-3.5 w-3.5 fill-[#facc15]" />
                                                {prod.averageRating > 0
                                                    ? prod.averageRating.toFixed(1)
                                                    : "New"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {prod.status === "approved" && (
                                        <Link
                                            href={`/products/${prod._id}`}
                                            className="neo-btn neo-btn-outline px-3 py-1.5 text-xs"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            View
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setEditingProduct(prod)}
                                        className="neo-btn neo-btn-yellow px-3 py-1.5 text-xs"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        Edit
                                    </button>
                                    {prod.status !== "archived" && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleArchive(prod._id, prod.title)
                                            }
                                            className="neo-btn neo-btn-outline px-3 py-1.5 text-xs"
                                        >
                                            <Archive className="h-3.5 w-3.5" />
                                            Archive
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDelete(prod._id, prod.title)
                                        }
                                        className="neo-btn neo-btn-outline px-3 py-1.5 text-xs text-red-600"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Delete
                                    </button>
                                </div>
                            </div>

                            {/* Admin Rejection Reason Banner */}
                            {prod.status === "rejected" && prod.rejectionReason && (
                                <div className="mt-4 flex items-start gap-2 rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]/20 p-3 text-xs text-[#111827]">
                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                                    <div>
                                        <span className="font-mono-data font-bold uppercase">
                                            Admin Rejection Reason:{" "}
                                        </span>
                                        <span>{prod.rejectionReason}</span>
                                    </div>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}

            {/* Edit Product Modal */}
            {editingProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <div className="neo-card max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white p-6 sm:p-8">
                        <div className="mb-5 flex items-center justify-between border-b-[1.5px] border-[#111827] pb-4">
                            <h2 className="font-display text-xl font-bold text-[#111827]">
                                Edit Product: {editingProduct.title}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setEditingProduct(null)}
                                aria-label="Close edit modal"
                                className="neo-btn neo-btn-outline p-2"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <ProductForm
                            initialProduct={editingProduct}
                            onSuccess={async () => {
                                setEditingProduct(null);
                                await refreshProducts();
                            }}
                            onCancel={() => setEditingProduct(null)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
