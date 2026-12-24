"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Lock, Search, X } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";
import type { PaginationMeta } from "@/types/marketplace";

interface AdminOrderItem {
    productId: string;
    title: string;
    priceAtPurchase: number;
    grossAmount: number;
    platformCommission: number;
    sellerNetEarnings: number;
}

interface AdminOrderRecord {
    _id: string;
    orderNumber: string;
    buyerEmail: string;
    subtotal: number;
    discountAmount: number;
    couponCode?: string;
    totalAmount: number;
    paymentStatus: string;
    orderStatus: string;
    items: AdminOrderItem[];
    createdAt: string;
}

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
    const [q, setQ] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("all");
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState<PaginationMeta>({
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
        pageSize: 10,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<AdminOrderRecord | null>(
        null
    );

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const params = new URLSearchParams();
                if (q) params.set("q", q);
                if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
                params.set("page", String(page));
                params.set("limit", "10");

                const res = await apiClient<{
                    success: boolean;
                    data: AdminOrderRecord[];
                    meta: PaginationMeta;
                }>(`/orders/admin/all?${params.toString()}`, {
                    requireAuth: true,
                });
                if (!active) return;
                setOrders(res.data || []);
                if (res.meta) setMeta(res.meta);
            } catch {
                // Handled gracefully
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void load();
        return () => {
            active = false;
        };
    }, [q, paymentStatus, page]);

    return (
        <div>
            <DashboardHeader
                badge="Order Audit"
                title="Order Management"
                subtitle="Search and inspect all marketplace orders. Payment statuses are strictly gateway-verified (read-only)."
            />

            <div className="mb-5 flex items-center gap-2 rounded-xl border-[1.5px] border-[#111827] bg-[#facc15]/30 px-4 py-2.5 text-xs font-semibold text-[#111827]">
                <Lock className="h-4 w-4 shrink-0" />
                Financial Integrity Policy: Admins cannot manually mark unpaid orders as
                paid. All paid statuses are verified directly via Stripe.
            </div>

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
                        placeholder="Search by Order ID or Buyer Email..."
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
                    value={paymentStatus}
                    onChange={(e) => {
                        setPaymentStatus(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter by payment status"
                    className="neo-input h-10 w-44"
                >
                    <option value="all">All Payment Statuses</option>
                    <option value="paid">Paid</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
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
                                    <th className="px-4 py-3">Order ID</th>
                                    <th className="px-4 py-3">Buyer Email</th>
                                    <th className="px-4 py-3">Items</th>
                                    <th className="px-4 py-3 text-right">Total</th>
                                    <th className="px-4 py-3">Payment</th>
                                    <th className="px-4 py-3">Order</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3 text-right">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {orders.map((order) => (
                                    <tr key={order._id} className="hover:bg-[#f6f4ee]/60">
                                        <td className="px-4 py-3 font-mono-data text-xs font-bold text-[#111827]">
                                            {order.orderNumber}
                                        </td>
                                        <td className="px-4 py-3 font-mono-data text-xs text-slate-600">
                                            {order.buyerEmail}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-700">
                                            {order.items.length} asset(s)
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono-data font-bold text-[#111827]">
                                            ${order.totalAmount.toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={order.paymentStatus} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={order.orderStatus} />
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedOrder(order)}
                                                className="neo-btn neo-btn-outline px-2.5 py-1 text-xs"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-3 text-xs">
                        <span className="font-mono-data font-bold text-slate-600">
                            Page {meta.currentPage} of {meta.totalPages} ({meta.totalCount}{" "}
                            orders)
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

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <div className="neo-card max-h-[85vh] w-full max-w-xl overflow-y-auto bg-white p-6">
                        <div className="flex items-center justify-between border-b-[1.5px] border-[#111827] pb-3">
                            <div>
                                <h2 className="font-display text-lg font-bold text-[#111827]">
                                    Order #{selectedOrder.orderNumber}
                                </h2>
                                <p className="font-mono-data text-xs text-slate-500">
                                    {selectedOrder.buyerEmail}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                className="neo-btn neo-btn-outline p-1.5"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-2.5">
                            {selectedOrder.items.map((item) => (
                                <div
                                    key={item.productId}
                                    className="rounded-xl border border-[#111827]/20 bg-[#f6f4ee] p-3 text-xs"
                                >
                                    <p className="font-bold text-[#111827]">{item.title}</p>
                                    <p className="mt-1 font-mono-data text-slate-600">
                                        Gross: ${item.grossAmount.toFixed(2)} · 10% Fee: $
                                        {item.platformCommission.toFixed(2)} · 90% Seller: $
                                        {item.sellerNetEarnings.toFixed(2)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 space-y-1 border-t border-slate-200 pt-3 text-xs">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-mono-data font-bold">
                                    ${selectedOrder.subtotal.toFixed(2)}
                                </span>
                            </div>
                            {selectedOrder.discountAmount > 0 && (
                                <div className="flex justify-between text-emerald-700">
                                    <span>Coupon ({selectedOrder.couponCode})</span>
                                    <span className="font-mono-data font-bold">
                                        -${selectedOrder.discountAmount.toFixed(2)}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between border-t border-[#111827] pt-2 text-sm font-bold">
                                <span>Total</span>
                                <span className="font-mono-data">
                                    ${selectedOrder.totalAmount.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
