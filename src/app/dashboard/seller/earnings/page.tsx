"use client";

import React, { useEffect, useState } from "react";
import { DollarSign, Percent, Wallet } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
    DashboardHeader,
    KpiCard,
} from "@/components/dashboard/DashboardPrimitives";

interface SellerSalesSummary {
    totalGrossSales: number;
    totalCommission: number;
    totalNetEarnings: number;
    totalUnitsSold: number;
}

interface EarningRow {
    _id: string;
    orderNumber: string;
    purchaseDate: string;
    productTitle: string;
    grossSale: number;
    commission: number;
    netEarnings: number;
}

export default function SellerEarningsPage() {
    const [summary, setSummary] = useState<SellerSalesSummary>({
        totalGrossSales: 0,
        totalCommission: 0,
        totalNetEarnings: 0,
        totalUnitsSold: 0,
    });
    const [rows, setRows] = useState<EarningRow[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<{
                    success: boolean;
                    data: EarningRow[];
                    summary: SellerSalesSummary;
                }>("/orders/seller/my-sales?limit=25", { requireAuth: true });
                if (!active) return;
                setRows(res.data || []);
                if (res.summary) setSummary(res.summary);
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
    }, []);

    return (
        <div>
            <DashboardHeader
                badge="Creator Payouts"
                title="90 / 10 Earnings Report"
                subtitle="Transparent breakdown of your gross marketplace sales, 10% platform commission, and 90% verified net earnings."
            />

            {isLoading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="neo-card h-32 animate-pulse bg-white" />
                    <div className="neo-card h-32 animate-pulse bg-white" />
                    <div className="neo-card h-32 animate-pulse bg-white" />
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <KpiCard
                            title="Est. Net Earnings (90%)"
                            value={`$${summary.totalNetEarnings.toFixed(2)}`}
                            subtitle={`From ${summary.totalUnitsSold} verified sales`}
                            icon={Wallet}
                            highlight
                        />
                        <KpiCard
                            title="Total Gross Sales"
                            value={`$${summary.totalGrossSales.toFixed(2)}`}
                            subtitle="100% verified paid orders"
                            icon={DollarSign}
                        />
                        <KpiCard
                            title="Platform Commission (10%)"
                            value={`$${summary.totalCommission.toFixed(2)}`}
                            subtitle="Covers Stripe & private hosting"
                            icon={Percent}
                        />
                    </div>

                    <section className="neo-card mt-8 overflow-hidden bg-white">
                        <div className="border-b-[1.5px] border-[#111827] bg-[#f6f4ee] px-5 py-3.5">
                            <h2 className="font-display text-base font-bold text-[#111827]">
                                Verified Paid Earnings History
                            </h2>
                        </div>
                        {rows.length === 0 ? (
                            <p className="p-10 text-center text-sm text-slate-600">
                                Your verified earnings entries will appear here once
                                buyers complete Stripe checkout on your products.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm">
                                    <thead className="border-b border-slate-200 font-mono-data text-[11px] uppercase text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3">Date</th>
                                            <th className="px-4 py-3">Order</th>
                                            <th className="px-4 py-3">Product</th>
                                            <th className="px-4 py-3 text-right">Gross</th>
                                            <th className="px-4 py-3 text-right">Fee (10%)</th>
                                            <th className="px-4 py-3 text-right">Net (90%)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {rows.map((r, idx) => (
                                            <tr key={`${r._id}-${idx}`}>
                                                <td className="px-4 py-3 text-xs text-slate-600">
                                                    {new Date(
                                                        r.purchaseDate
                                                    ).toLocaleDateString()}
                                                </td>
                                                <td className="px-4 py-3 font-mono-data text-xs font-bold text-[#111827]">
                                                    {r.orderNumber}
                                                </td>
                                                <td className="px-4 py-3 font-semibold text-[#111827]">
                                                    {r.productTitle}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono-data">
                                                    ${r.grossSale.toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono-data text-red-600">
                                                    -${r.commission.toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono-data font-bold text-emerald-700">
                                                    ${r.netEarnings.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}
