"use client";

import React, { useEffect, useState } from "react";
import {
    Clock,
    DollarSign,
    Package,
    Receipt,
    UserCheck,
    Users,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
    DashboardHeader,
    KpiCard,
} from "@/components/dashboard/DashboardPrimitives";
import {
    NeoAreaChart,
    NeoBarChart,
    NeoCategoryDonutChart,
} from "@/components/dashboard/NeoCharts";

interface AdminDashboardResponse {
    success: boolean;
    data: {
        stats: {
            totalUsers: number;
            totalBuyers: number;
            totalSellers: number;
            totalAdmins: number;
            pendingSellerApplications: number;
            totalProducts: number;
            approvedProducts: number;
            pendingApprovals: number;
            rejectedProducts: number;
            totalOrders: number;
            paidOrders: number;
            verifiedGrossRevenue: number;
        };
        monthlySalesRevenueChart: Array<{
            month: string;
            label: string;
            orders: number;
            revenue: number;
        }>;
        userRegistrationChart: Array<{
            month: string;
            label: string;
            registrations: number;
        }>;
        categoryDistributionChart: Array<{
            category: string;
            count: number;
            totalSales: number;
        }>;
    };
}

export default function AdminOverviewPage() {
    const [data, setData] = useState<AdminDashboardResponse["data"] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<AdminDashboardResponse>(
                    "/dashboard/admin",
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

    const s = data?.stats || {
        totalUsers: 0,
        totalBuyers: 0,
        totalSellers: 0,
        totalAdmins: 0,
        pendingSellerApplications: 0,
        totalProducts: 0,
        approvedProducts: 0,
        pendingApprovals: 0,
        rejectedProducts: 0,
        totalOrders: 0,
        paidOrders: 0,
        verifiedGrossRevenue: 0,
    };

    const revenueChart = (data?.monthlySalesRevenueChart || []).map((r) => ({
        label: r.label,
        value: r.revenue,
    }));

    const userChart = (data?.userRegistrationChart || []).map((r) => ({
        label: r.label,
        value: r.registrations,
    }));

    const categoryChart = (data?.categoryDistributionChart || []).map((r) => ({
        label: r.category,
        value: r.count,
    }));

    return (
        <div>
            <DashboardHeader
                badge="Admin Console"
                title="Platform Overview & Analytics"
                subtitle="Live MongoDB aggregation pipelines tracking verified revenue, user growth, moderation queues, and catalog distribution."
            />

            {isLoading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div
                            key={i}
                            className="neo-card h-32 animate-pulse bg-white"
                        />
                    ))}
                </div>
            ) : (
                <>
                    {/* 6 Clickable Admin KPI Cards */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <KpiCard
                            title="Verified Gross Revenue"
                            value={`$${s.verifiedGrossRevenue.toFixed(2)}`}
                            subtitle={`${s.paidOrders} paid orders · Audit payments →`}
                            icon={DollarSign}
                            highlight
                            href="/dashboard/admin/payments"
                        />
                        <KpiCard
                            title="Total Users"
                            value={s.totalUsers}
                            subtitle={`${s.totalBuyers} Buyers · ${s.totalSellers} Sellers · ${s.totalAdmins} Admins`}
                            icon={Users}
                            accent="indigo"
                            href="/dashboard/admin/users"
                        />
                        <KpiCard
                            title="Seller Applications"
                            value={s.pendingSellerApplications}
                            subtitle="Pending creator reviews →"
                            icon={UserCheck}
                            accent={
                                s.pendingSellerApplications > 0
                                    ? "coral"
                                    : "lavender"
                            }
                            href="/dashboard/admin/sellers"
                        />
                        <KpiCard
                            title="Total Products"
                            value={s.totalProducts}
                            subtitle={`${s.approvedProducts} live · ${s.rejectedProducts} rejected`}
                            icon={Package}
                            accent="mint"
                            href="/dashboard/admin/products"
                        />
                        <KpiCard
                            title="Pending Approvals"
                            value={s.pendingApprovals}
                            subtitle="Products awaiting moderation →"
                            icon={Clock}
                            accent={s.pendingApprovals > 0 ? "coral" : "yellow"}
                            href="/dashboard/admin/products"
                        />
                        <KpiCard
                            title="Total Orders"
                            value={s.totalOrders}
                            subtitle={`${s.paidOrders} verified paid · View orders →`}
                            icon={Receipt}
                            accent="sky"
                            href="/dashboard/admin/orders"
                        />
                    </div>

                    {/* 3 Required MongoDB Aggregation Charts (Recharts) */}
                    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <NeoAreaChart
                            title="Monthly Verified Revenue"
                            subtitle="Confirmed Stripe gross revenue per month"
                            data={revenueChart}
                            color="#4f46e5"
                            valuePrefix="$"
                            emptyMessage="No verified paid orders yet."
                        />
                        <NeoBarChart
                            title="User Registrations"
                            subtitle="Monthly new account sign-ups across all roles"
                            data={userChart}
                            color="#2dd4bf"
                            emptyMessage="No registration history available."
                        />
                    </div>

                    <div className="mt-6">
                        <NeoCategoryDonutChart
                            title="Approved Catalog Distribution by Category"
                            subtitle="Active approved digital products grouped by category"
                            data={categoryChart}
                            emptyMessage="No approved products found across categories."
                        />
                    </div>
                </>
            )}
        </div>
    );
}
