"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Search, X } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";
import type { PaginationMeta } from "@/types/marketplace";

interface AdminPaymentRecord {
    _id: string;
    orderId: string;
    orderNumber?: string;
    buyerEmail: string;
    gateway: string;
    transactionId: string;
    amount: number;
    currency: string;
    status: string;
    gatewayMeta?: Record<string, unknown>;
    validatedAt?: string | null;
    createdAt: string;
}

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<AdminPaymentRecord[]>([]);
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
    const [selectedPayment, setSelectedPayment] =
        useState<AdminPaymentRecord | null>(null);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const params = new URLSearchParams();
                if (q) params.set("q", q);
                if (statusFilter !== "all") params.set("status", statusFilter);
                params.set("page", String(page));
                params.set("limit", "10");

                const res = await apiClient<{
                    success: boolean;
                    data: AdminPaymentRecord[];
                    meta: PaginationMeta;
                }>(`/payments/admin/all?${params.toString()}`, {
                    requireAuth: true,
                });
                if (!active) return;
                setPayments(res.data || []);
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
    }, [q, statusFilter, page]);

    return (
        <div>
            <DashboardHeader
                badge="Payment Audit Log"
                title="Payment Management"
                subtitle="Search by Transaction ID or buyer email and inspect sanitized gateway validation records (zero card or secret data)."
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
                        placeholder="Search by Transaction ID, Order ID, or Buyer Email..."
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
                    aria-label="Filter by payment status"
                    className="neo-input h-10 w-40"
                >
                    <option value="all">All Statuses</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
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
                                    <th className="px-4 py-3">Transaction ID</th>
                                    <th className="px-4 py-3">Order ID</th>
                                    <th className="px-4 py-3">Buyer</th>
                                    <th className="px-4 py-3">Gateway</th>
                                    <th className="px-4 py-3 text-right">Amount</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Validated</th>
                                    <th className="px-4 py-3 text-right">Meta</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {payments.map((p) => (
                                    <tr key={p._id} className="hover:bg-[#f6f4ee]/60">
                                        <td className="px-4 py-3 font-mono-data text-xs font-bold text-[#111827]">
                                            {p.transactionId.slice(0, 18)}…
                                        </td>
                                        <td className="px-4 py-3 font-mono-data text-xs text-slate-700">
                                            {p.orderNumber || p.orderId.slice(-8)}
                                        </td>
                                        <td className="px-4 py-3 font-mono-data text-xs text-slate-600">
                                            {p.buyerEmail}
                                        </td>
                                        <td className="px-4 py-3 font-mono-data text-xs uppercase font-bold">
                                            {p.gateway}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono-data font-bold text-[#111827]">
                                            ${p.amount.toFixed(2)} {p.currency}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={p.status} />
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {p.validatedAt
                                                ? new Date(
                                                      p.validatedAt
                                                  ).toLocaleString()
                                                : "—"}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedPayment(p)}
                                                className="neo-btn neo-btn-outline px-2.5 py-1 text-xs"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                Inspect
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
                            transactions)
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

            {/* Sanitized Gateway Metadata Modal */}
            {selectedPayment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <div className="neo-card w-full max-w-lg bg-white p-6">
                        <div className="flex items-center justify-between border-b-[1.5px] border-[#111827] pb-3">
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                Sanitized Validation Details
                            </h2>
                            <button
                                type="button"
                                onClick={() => setSelectedPayment(null)}
                                className="neo-btn neo-btn-outline p-1.5"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="mt-3 break-all font-mono-data text-xs text-slate-600">
                            Transaction: {selectedPayment.transactionId}
                        </p>
                        <pre className="mt-3 overflow-x-auto rounded-xl border-[1.5px] border-[#111827] bg-[#111827] p-4 font-mono-data text-xs text-[#2dd4bf]">
                            {JSON.stringify(
                                selectedPayment.gatewayMeta || {},
                                null,
                                2
                            )}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
}
