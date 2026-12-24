"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { DashboardHeader } from "@/components/dashboard/DashboardPrimitives";
import type { PaginationMeta } from "@/types/marketplace";

interface SellerSaleItem {
    _id: string;
    orderNumber: string;
    buyerEmail: string;
    purchaseDate: string;
    productId: string;
    productTitle: string;
    quantity: number;
    grossSale: number;
    commission: number;
    netEarnings: number;
}

interface SellerSalesResponse {
    success: boolean;
    data: SellerSaleItem[];
    meta: PaginationMeta;
}

export default function SellerSalesPage() {
    const [sales, setSales] = useState<SellerSaleItem[]>([]);
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState<PaginationMeta>({
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
        pageSize: 10,
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<SellerSalesResponse>(
                    `/orders/seller/my-sales?page=${page}&limit=10`,
                    { requireAuth: true }
                );
                if (!active) return;
                setSales(res.data || []);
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
    }, [page]);

    return (
        <div>
            <DashboardHeader
                badge="Sales Ledger"
                title="Verified Paid Sales"
                subtitle="Every paid digital license sold across your products with transparent 10% commission and 90% net earnings."
            />

            {isLoading ? (
                <div className="neo-card h-64 animate-pulse bg-white" />
            ) : sales.length === 0 ? (
                <div className="neo-card bg-white p-12 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#2dd4bf]">
                        <TrendingUp className="h-7 w-7 text-[#111827]" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#111827]">
                        No verified sales yet
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Paid orders containing your approved digital products will appear
                        here automatically.
                    </p>
                </div>
            ) : (
                <div className="neo-card overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="border-b-[1.5px] border-[#111827] bg-[#f6f4ee] font-mono-data text-[11px] uppercase text-[#111827]">
                                <tr>
                                    <th className="px-4 py-3">Order ID</th>
                                    <th className="px-4 py-3">Product</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3 text-center">Qty</th>
                                    <th className="px-4 py-3 text-right">Gross</th>
                                    <th className="px-4 py-3 text-right">
                                        Commission (10%)
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Net Earnings (90%)
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {sales.map((item, idx) => (
                                    <tr
                                        key={`${item._id}-${item.productId}-${idx}`}
                                        className="hover:bg-[#f6f4ee]/60"
                                    >
                                        <td className="px-4 py-3 font-mono-data text-xs font-bold text-[#111827]">
                                            {item.orderNumber}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-[#111827]">
                                            {item.productTitle}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {new Date(
                                                item.purchaseDate
                                            ).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3 text-center font-mono-data">
                                            {item.quantity}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono-data">
                                            ${item.grossSale.toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono-data text-red-600">
                                            -${item.commission.toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono-data font-bold text-emerald-700">
                                            ${item.netEarnings.toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {meta.totalPages > 1 && (
                        <div className="flex items-center justify-between border-t-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-3 text-xs">
                            <span className="font-mono-data font-bold text-slate-600">
                                Page {meta.currentPage} of {meta.totalPages} (
                                {meta.totalCount} sales)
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
                    )}
                </div>
            )}
        </div>
    );
}
