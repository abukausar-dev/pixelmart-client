"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    Archive,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Search,
    Trash2,
    X,
    XCircle,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";
import type { PaginationMeta, Product } from "@/types/marketplace";

interface AdminProductsResponse {
    success: boolean;
    data: Product[];
    meta: PaginationMeta;
}

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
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

    const [rejectTarget, setRejectTarget] = useState<Product | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const refreshProducts = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (q) params.set("q", q);
            if (statusFilter !== "all") params.set("status", statusFilter);
            params.set("page", String(page));
            params.set("limit", "10");

            const res = await apiClient<AdminProductsResponse>(
                `/products/admin/all?${params.toString()}`,
                { requireAuth: true }
            );
            setProducts(res.data || []);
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

                const res = await apiClient<AdminProductsResponse>(
                    `/products/admin/all?${params.toString()}`,
                    { requireAuth: true }
                );
                if (!active) return;
                setProducts(res.data || []);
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
        productId: string,
        action: "approved" | "rejected" | "archived" | "delete",
        reason?: string
    ) => {
        if (action === "delete") {
            const confirmed = window.confirm(
                "Permanently delete this product from the marketplace? This cannot be undone."
            );
            if (!confirmed) return;
        }
        setBusyId(productId);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/products/admin/${productId}/status`,
                {
                    method: "PATCH",
                    body: {
                        action,
                        ...(reason ? { rejectionReason: reason } : {}),
                    },
                    requireAuth: true,
                }
            );
            toast.success(res.message || `Product action "${action}" completed.`);
            await refreshProducts();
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

    const handleRejectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectTarget) return;
        if (rejectionReason.trim().length < 5) {
            toast.error("Mandatory rejection reason must be at least 5 characters.");
            return;
        }
        await handleModerate(rejectTarget._id, "rejected", rejectionReason.trim());
        setRejectTarget(null);
        setRejectionReason("");
    };

    return (
        <div>
            <DashboardHeader
                badge="Catalog Moderation"
                title="Product Management"
                subtitle="Approve, reject (with mandatory feedback shown to the Seller), or archive marketplace listings."
            />

            {/* Search & Status Filter */}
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
                        placeholder="Search by product title or seller..."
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
                    aria-label="Filter by product status"
                    className="neo-input h-10 w-40"
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="archived">Archived</option>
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
                                    <th className="px-4 py-3">Product</th>
                                    <th className="px-4 py-3">Seller</th>
                                    <th className="px-4 py-3">Category</th>
                                    <th className="px-4 py-3">Price</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Submitted</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {products.map((prod) => (
                                    <tr key={prod._id} className="hover:bg-[#f6f4ee]/60">
                                        <td className="px-4 py-3 font-semibold text-[#111827]">
                                            {prod.title}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {prod.sellerName}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {prod.categoryName}
                                        </td>
                                        <td className="px-4 py-3 font-mono-data font-bold text-[#111827]">
                                            ${(prod.discountPrice || prod.price).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={prod.status} />
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {new Date(prod.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
                                                {prod.status === "approved" && (
                                                    <Link
                                                        href={`/products/${prod._id}`}
                                                        title="View live product"
                                                        aria-label="View live product"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-white text-[#111827] shadow-[2px_2px_0px_#111827] transition-transform hover:-translate-y-0.5 hover:bg-[#f6f4ee]"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                    </Link>
                                                )}
                                                {prod.status !== "approved" && (
                                                    <button
                                                        type="button"
                                                        title="Approve product"
                                                        aria-label="Approve product"
                                                        disabled={busyId === prod._id}
                                                        onClick={() =>
                                                            handleModerate(
                                                                prod._id,
                                                                "approved"
                                                            )
                                                        }
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#2dd4bf] text-[#111827] shadow-[2px_2px_0px_#111827] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                                                    >
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                {prod.status !== "rejected" && (
                                                    <button
                                                        type="button"
                                                        title="Reject product (with reason)"
                                                        aria-label="Reject product"
                                                        disabled={busyId === prod._id}
                                                        onClick={() =>
                                                            setRejectTarget(prod)
                                                        }
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#ff6b6b] text-[#111827] shadow-[2px_2px_0px_#111827] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                                                    >
                                                        <XCircle className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                {prod.status !== "archived" && (
                                                    <button
                                                        type="button"
                                                        title="Archive product"
                                                        aria-label="Archive product"
                                                        disabled={busyId === prod._id}
                                                        onClick={() =>
                                                            handleModerate(
                                                                prod._id,
                                                                "archived"
                                                            )
                                                        }
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#facc15] text-[#111827] shadow-[2px_2px_0px_#111827] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                                                    >
                                                        <Archive className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    title="Permanently delete product"
                                                    aria-label="Delete product"
                                                    disabled={busyId === prod._id}
                                                    onClick={() =>
                                                        handleModerate(
                                                            prod._id,
                                                            "delete"
                                                        )
                                                    }
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-white text-red-600 shadow-[2px_2px_0px_#111827] transition-transform hover:-translate-y-0.5 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Backend Pagination */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-3 text-xs">
                        <span className="font-mono-data font-bold text-slate-600">
                            Page {meta.currentPage} of {meta.totalPages} ({meta.totalCount}{" "}
                            products)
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

            {/* Mandatory Rejection Reason Modal */}
            {rejectTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <form
                        onSubmit={handleRejectSubmit}
                        className="neo-card w-full max-w-md space-y-4 bg-white p-6"
                    >
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                Reject Product Listing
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
                            Mandatory rejection reason for{" "}
                            <span className="font-bold text-[#111827]">
                                {rejectTarget.title}
                            </span>{" "}
                            (displayed directly to the Seller):
                        </p>
                        <textarea
                            rows={3}
                            required
                            minLength={5}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="e.g. Preview screenshots are low resolution or missing documentation."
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
                                Confirm Reject
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
