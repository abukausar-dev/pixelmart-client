"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    DollarSign,
    Download,
    ShoppingBag,
    Star,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
    DashboardHeader,
    KpiCard,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";

interface BuyerOrderItem {
    productId: string;
    title: string;
    thumbnail?: string;
    grossAmount: number;
}

interface BuyerOrder {
    _id: string;
    orderNumber: string;
    totalAmount: number;
    paymentStatus: string;
    orderStatus: string;
    items: BuyerOrderItem[];
    lastDownloadedAt?: string;
    createdAt: string;
}

interface BuyerDashboardResponse {
    success: boolean;
    data: {
        stats: {
            totalPurchases: number;
            totalSpent: number;
            downloadableCount: number;
            totalReviews: number;
        };
        recentPurchases: BuyerOrder[];
        recentDownloads: BuyerOrder[];
    };
}

export default function BuyerOverviewPage() {
    const [data, setData] = useState<BuyerDashboardResponse["data"] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<BuyerDashboardResponse>(
                    "/dashboard/buyer",
                    { requireAuth: true }
                );
                if (active) setData(res.data);
            } catch {
                // Handled gracefully (e.g., during sign-out transition)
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
        totalPurchases: 0,
        totalSpent: 0,
        downloadableCount: 0,
        totalReviews: 0,
    };

    return (
        <div>
            <DashboardHeader
                badge="Buyer Overview"
                title="Welcome to Your Workspace"
                subtitle="Live summary of your verified purchases, downloadable assets, and reviews."
                action={
                    <Link href="/explore" className="neo-btn neo-btn-primary text-xs">
                        Explore New Assets
                        <ArrowRight className="h-4 w-4" />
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
                    {/* 4 Real Aggregation KPIs (All Clickable Links) */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <KpiCard
                            title="Total Spent"
                            value={`$${stats.totalSpent.toFixed(2)}`}
                            subtitle="View payment history & slips →"
                            icon={DollarSign}
                            highlight
                            href="/dashboard/buyer/purchases"
                        />
                        <KpiCard
                            title="Total Purchases"
                            value={stats.totalPurchases}
                            subtitle="View completed orders →"
                            icon={ShoppingBag}
                            accent="indigo"
                            href="/dashboard/buyer/purchases"
                        />
                        <KpiCard
                            title="Downloadable Assets"
                            value={stats.downloadableCount}
                            subtitle="Open download hub →"
                            icon={Download}
                            accent="mint"
                            href="/dashboard/buyer/purchases"
                        />
                        <KpiCard
                            title="My Reviews"
                            value={stats.totalReviews}
                            subtitle="Manage verified reviews →"
                            icon={Star}
                            accent="lavender"
                            href="/dashboard/buyer/reviews"
                        />
                    </div>

                    {/* Recent Purchases + Recently Accessed Downloads */}
                    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <section className="neo-card bg-white p-5 sm:p-6">
                            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                                <h2 className="font-display text-lg font-bold text-[#111827]">
                                    Recent Purchases
                                </h2>
                                <Link
                                    href="/dashboard/buyer/purchases"
                                    className="font-mono-data text-xs font-bold uppercase text-[#4f46e5] hover:underline"
                                >
                                    View All →
                                </Link>
                            </div>

                            {!data?.recentPurchases.length ? (
                                <p className="py-6 text-center text-sm text-slate-600">
                                    No purchases yet. Explore the marketplace to grab
                                    your first digital asset!
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {data.recentPurchases.map((order) => (
                                        <Link
                                            key={order._id}
                                            href={`/dashboard/buyer/purchases#order-${order._id}`}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-[#111827]/20 bg-[#f6f4ee] p-3.5 transition-colors hover:border-[#111827] hover:bg-[#facc15]/20"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-mono-data text-xs font-bold text-[#111827]">
                                                    {order.orderNumber}
                                                </p>
                                                <p className="mt-0.5 truncate text-xs text-slate-600">
                                                    {order.items
                                                        .map((i) => i.title)
                                                        .join(", ")}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 flex-col items-end gap-1">
                                                <span className="font-mono-data text-sm font-bold text-[#111827]">
                                                    ${order.totalAmount.toFixed(2)}
                                                </span>
                                                <StatusBadge
                                                    status={order.paymentStatus}
                                                />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="neo-card bg-white p-5 sm:p-6">
                            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                                <h2 className="font-display text-lg font-bold text-[#111827]">
                                    Recently Accessed Downloads
                                </h2>
                                <Link
                                    href="/dashboard/buyer/purchases"
                                    className="font-mono-data text-xs font-bold uppercase text-[#4f46e5] hover:underline"
                                >
                                    Download Hub →
                                </Link>
                            </div>

                            {!data?.recentDownloads.length ? (
                                <p className="py-6 text-center text-sm text-slate-600">
                                    Downloaded assets will appear here once you access
                                    your files from My Purchases.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {data.recentDownloads.map((order) => (
                                        <Link
                                            key={order._id}
                                            href={`/dashboard/buyer/purchases#order-${order._id}`}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-[#111827]/20 bg-[#f6f4ee] p-3.5 transition-colors hover:border-[#111827] hover:bg-[#2dd4bf]/20"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-[#111827]">
                                                    {order.items[0]?.title ||
                                                        order.orderNumber}
                                                </p>
                                                <p className="font-mono-data text-[11px] text-slate-500">
                                                    Last downloaded:{" "}
                                                    {order.lastDownloadedAt
                                                        ? new Date(
                                                              order.lastDownloadedAt
                                                          ).toLocaleString()
                                                        : "—"}
                                                </p>
                                            </div>
                                            <span className="neo-btn neo-btn-yellow shrink-0 px-3 py-1.5 text-xs">
                                                <Download className="h-3.5 w-3.5" />
                                                Access
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </>
            )}
        </div>
    );
}
