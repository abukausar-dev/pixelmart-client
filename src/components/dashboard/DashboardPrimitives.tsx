import React from "react";
import Link from "next/link";

interface KpiCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
    href?: string;
}

/**
 * STACK-inspired Neo-Brutalist KPI card.
 * Yellow (#FACC15) highlight is reserved for the primary KPI card only (DESIGN.md).
 * When `href` is provided, the entire card acts as a clickable navigation link.
 */
export function KpiCard({
    title,
    value,
    subtitle,
    icon: Icon,
    highlight = false,
    href,
}: KpiCardProps) {
    const content = (
        <>
            <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-xs font-bold uppercase tracking-wider opacity-80">
                    {title}
                </span>
                <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] border-[#111827] ${
                        highlight ? "bg-white" : "bg-[#f6f4ee]"
                    }`}
                >
                    <Icon className="h-4 w-4 text-[#111827]" />
                </div>
            </div>

            <div className="mt-4">
                <p className="font-mono-data text-2xl font-bold tracking-tight sm:text-3xl">
                    {value}
                </p>
                {subtitle && (
                    <p className="mt-1 text-xs font-medium opacity-75">{subtitle}</p>
                )}
            </div>
        </>
    );

    const baseClasses = `neo-card flex flex-col justify-between p-5 ${
        highlight ? "bg-[#facc15] text-[#111827]" : "bg-white text-[#111827]"
    }`;

    if (href) {
        return (
            <Link href={href} className={`${baseClasses} neo-card-hover block`}>
                {content}
            </Link>
        );
    }

    return <div className={baseClasses}>{content}</div>;
}

interface DashboardHeaderProps {
    badge: string;
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
}

export function DashboardHeader({
    badge,
    title,
    subtitle,
    action,
}: DashboardHeaderProps) {
    return (
        <div className="mb-6 flex flex-col justify-between gap-4 border-b-[1.5px] border-[#111827] pb-5 sm:flex-row sm:items-end">
            <div>
                <span className="neo-badge bg-white text-[#111827]">{badge}</span>
                <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                    {title}
                </h1>
                {subtitle && (
                    <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}

const STATUS_STYLES: Record<string, string> = {
    approved: "bg-[#2dd4bf] text-[#111827]",
    paid: "bg-[#2dd4bf] text-[#111827]",
    completed: "bg-[#2dd4bf] text-[#111827]",
    active: "bg-[#2dd4bf] text-[#111827]",
    verified: "bg-[#2dd4bf] text-[#111827]",
    pending: "bg-[#facc15] text-[#111827]",
    unpaid: "bg-[#facc15] text-[#111827]",
    rejected: "bg-[#ff6b6b] text-[#111827]",
    failed: "bg-[#ff6b6b] text-[#111827]",
    blocked: "bg-[#ff6b6b] text-[#111827]",
    cancelled: "bg-slate-200 text-[#111827]",
    archived: "bg-slate-200 text-[#111827]",
};

export function StatusBadge({ status }: { status: string }) {
    const key = (status || "").toLowerCase();
    const colorClass = STATUS_STYLES[key] || "bg-[#f6f4ee] text-[#111827]";
    return <span className={`neo-badge ${colorClass}`}>{status}</span>;
}
