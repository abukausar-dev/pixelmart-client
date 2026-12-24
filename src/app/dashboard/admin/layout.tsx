import React, { Suspense } from "react";
import { RoleGuard } from "@/components/guards/RouteGuards";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#f6f4ee] font-display font-bold">
                    Loading Admin Console...
                </div>
            }
        >
            <RoleGuard allowedRoles={["admin"]}>
                <DashboardShell role="admin">{children}</DashboardShell>
            </RoleGuard>
        </Suspense>
    );
}
