"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    DollarSign,
    Package,
    PlusCircle,
    Star,
    TrendingUp,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
    DashboardHeader,
    KpiCard,
} from "@/components/dashboard/DashboardPrimitives";
import { NeoAreaChart, NeoBarChart } from "@/components/dashboard/NeoCharts";
import type { Product } from "@/types/marketplace";

interface SellerDashboardResponse {
    success: boolean;
    data: {
        stats: {
            totalProducts: number;
            approvedProducts: number;
            pendingProducts: number;
            rejectedProducts: number;
            totalSales: number;
            grossSales: number;
            platformCommission: number;
            netEarnings: number;
            avgRating: number;
        };
        monthlySalesChart: Array<{
            month: string;
            label: string;
            sales: number;
            grossSales: number;
            netEarnings: number;
        }>;
        bestSellingProducts: Product[];
    };
}

export default function SellerOverviewPage() {
    const [data, setData] = useState<SellerDashboardResponse["data"] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<SellerDashboardResponse>(
                    "/dashboard/seller",
                    { requireAuth: true }
                );
                if (active) setData(res.data);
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

    const stats = data?.stats || {
        totalProducts: 0,
        approvedProducts: 0,
        pendingProducts: 0,
        rejectedProducts: 0,
        totalSales: 0,
        grossSales: 0,
        platformCommission: 0,
        netEarnings: 0,
        avgRating: 0,
    };

    const salesChartData = (data?.monthlySalesChart || []).map((row) => ({
        label: row.label,
        value: row.sales,
    }));

    const earningsChartData = (data?.monthlySalesChart || []).map((row) => ({
        label: row.label,
        value: row.netEarnings,
    }));

    return (
        <div>
            <DashboardHeader
                badge="Seller Overview"
                title="Creator Studio Analytics"
                subtitle="Real-time MongoDB aggregation metrics across your digital catalog, sales, and 90% net earnings."
                action={
                    <Link
                        href="/dashboard/seller/products/add"
                        className="neo-btn neo-btn-primary text-xs"
                    >
                        <PlusCircle className="h-4 w-4" />
                        Add New Product
                    </Link>
                }
            />

            {isLoading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={i}
                            className="neo-card h-32 animate-pulse bg-white"
                        />
                    ))}
                </div>
            ) : (
                <>
                    {/* 4 Clickable KPI Cards */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <KpiCard
                            title="Est. Net Earnings (90%)"
                            value={`$${stats.netEarnings.toFixed(2)}`}
                            subtitle={`Gross: $${stats.grossSales.toFixed(2)} →`}
                            icon={DollarSign}
                            highlight
                            href="/dashboard/seller/earnings"
                        />
                        <KpiCard
                            title="Verified Sales"
                            value={stats.totalSales}
                            subtitle="View sales ledger →"
                            icon={TrendingUp}
                            accent="mint"
                            href="/dashboard/seller/sales"
                        />
                        <KpiCard
                            title="My Products"
                            value={stats.totalProducts}
                            subtitle={`${stats.approvedProducts} live · ${stats.pendingProducts} pending · ${stats.rejectedProducts} rejected`}
                            icon={Package}
                            accent="indigo"
                            href="/dashboard/seller/products"
                        />
                        <KpiCard
                            title="Average Rating"
                            value={
                                stats.avgRating > 0
                                    ? `${stats.avgRating.toFixed(1)} ★`
                                    : "N/A"
                            }
                            subtitle="Read customer reviews →"
                            icon={Star}
                            accent="lavender"
                            href="/dashboard/seller/reviews"
                        />
                    </div>

                    {/* Monthly Sales & Net Earnings Charts (Recharts) */}
                    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <NeoBarChart
                            title="Monthly Sales Volume"
                            subtitle="Verified paid digital licenses sold per month"
                            data={salesChartData}
                            color="#4f46e5"
                            emptyMessage="Monthly sales bars will appear once buyers purchase your approved products."
                        />
                        <NeoAreaChart
                            title="Monthly Net Earnings (90%)"
                            subtitle="Your 90% creator payout after 10% platform commission"
                            data={earningsChartData}
                            color="#2dd4bf"
                            valuePrefix="$"
                            emptyMessage="Monthly net earnings will appear after your first verified sale."
                        />
                    </div>

                    {/* Best-Selling Products */}
                    <section className="neo-card mt-8 bg-white p-6">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                Best-Selling Products
                            </h2>
                            <Link
                                href="/dashboard/seller/products"
                                className="font-mono-data text-xs font-bold uppercase text-[#4f46e5] hover:underline"
                            >
                                Manage All →
                            </Link>
                        </div>

                        {!data?.bestSellingProducts.length ? (
                            <p className="py-6 text-center text-sm text-slate-600">
                                No approved products yet. Submit your first digital asset
                                to start selling!
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {data.bestSellingProducts.map((prod) => (
                                    <Link
                                        key={prod._id}
                                        href={`/products/${prod._id}`}
                                        className="flex items-center justify-between gap-4 rounded-xl border border-[#111827]/20 bg-[#f6f4ee] p-3.5 transition-colors hover:border-[#111827] hover:bg-[#facc15]/20"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-display text-sm font-bold text-[#111827]">
                                                {prod.title}
                                            </p>
                                            <p className="font-mono-data text-xs text-slate-600">
                                                {prod.categoryName} · $
                                                {(
                                                    prod.discountPrice || prod.price
                                                ).toFixed(2)}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-4 font-mono-data text-xs font-bold text-[#111827]">
                                            <span>{prod.totalSales} sales</span>
                                            <span className="inline-flex items-center gap-1">
                                                <Star className="h-3.5 w-3.5 fill-[#facc15]" />
                                                {prod.averageRating > 0
                                                    ? prod.averageRating.toFixed(1)
                                                    : "New"}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}
