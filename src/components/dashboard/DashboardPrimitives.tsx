import React from "react";
import Link from "next/link";

export type KpiAccent =
    | "indigo"
    | "mint"
    | "lavender"
    | "coral"
    | "sky"
    | "yellow";

const KPI_ACCENT_STYLES: Record<
    KpiAccent,
    { iconBox: string; iconColor: string; valueColor: string; labelColor: string }
> = {
    indigo: {
        iconBox: "bg-[#4f46e5]",
        iconColor: "text-white",
        valueColor: "text-[#4338ca]",
        labelColor: "text-[#3730a3]",
    },
    mint: {
        iconBox: "bg-[#2dd4bf]",
        iconColor: "text-[#111827]",
        valueColor: "text-[#0f766e]",
        labelColor: "text-[#115e59]",
    },
    lavender: {
        iconBox: "bg-[#a78bfa]",
        iconColor: "text-[#111827]",
        valueColor: "text-[#6d28d9]",
        labelColor: "text-[#5b21b6]",
    },
    coral: {
        iconBox: "bg-[#ff6b6b]",
        iconColor: "text-[#111827]",
        valueColor: "text-[#dc2626]",
        labelColor: "text-[#b91c1c]",
    },
    sky: {
        iconBox: "bg-[#38bdf8]",
        iconColor: "text-[#111827]",
        valueColor: "text-[#0369a1]",
        labelColor: "text-[#075985]",
    },
    yellow: {
        iconBox: "bg-[#facc15]",
        iconColor: "text-[#111827]",
        valueColor: "text-[#b45309]",
        labelColor: "text-[#92400e]",
    },
};

interface KpiCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
    accent?: KpiAccent;
    href?: string;
}

/**
 * STACK-inspired Neo-Brutalist KPI card.
 * Yellow (#FACC15) full highlight is reserved for the primary hero KPI card.
 * Secondary cards keep a clean white surface with semantic high-contrast typography & icon badges.
 */
export function KpiCard({
    title,
    value,
    subtitle,
    icon: Icon,
    highlight = false,
    accent,
    href,
}: KpiCardProps) {
    const accentStyle = accent ? KPI_ACCENT_STYLES[accent] : null;

    const content = (
        <>
            <div className="flex items-center justify-between gap-2">
                <span
                    className={`font-mono-data text-xs font-extrabold uppercase tracking-wider ${
                        highlight
                            ? "text-[#111827]"
                            : accentStyle
                              ? accentStyle.labelColor
                              : "text-slate-700"
                    }`}
                >
                    {title}
                </span>
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#111827] shadow-[2px_2px_0px_#111827] ${
                        highlight
                            ? "bg-white"
                            : accentStyle
                              ? accentStyle.iconBox
                              : "bg-[#f6f4ee]"
                    }`}
                >
                    <Icon
                        className={`h-4 w-4 ${
                            highlight
                                ? "text-[#111827]"
                                : accentStyle
                                  ? accentStyle.iconColor
                                  : "text-[#111827]"
                        }`}
                    />
                </div>
            </div>

            <div className="mt-4">
                <p
                    className={`font-display text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${
                        highlight
                            ? "text-[#111827]"
                            : accentStyle
                              ? accentStyle.valueColor
                              : "text-[#111827]"
                    }`}
                >
                    {value}
                </p>
                {subtitle && (
                    <p
                        className={`mt-1.5 text-xs font-semibold ${
                            highlight ? "text-[#111827]/85" : "text-slate-700"
                        }`}
                    >
                        {subtitle}
                    </p>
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
