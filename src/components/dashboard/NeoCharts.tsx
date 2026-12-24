"use client";

import React from "react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

export interface ChartDataPoint {
    label: string;
    value: number;
    secondaryValue?: number;
}

interface BaseChartProps {
    title: string;
    subtitle?: string;
    data: ChartDataPoint[];
    color?: string;
    barColor?: string;
    valuePrefix?: string;
    valueSuffix?: string;
    emptyMessage?: string;
}

const NEO_PALETTE = [
    "#facc15", // Yellow
    "#2dd4bf", // Mint
    "#a78bfa", // Lavender
    "#ff6b6b", // Coral
    "#4f46e5", // Indigo
    "#0ea5e9", // Sky
];

interface CustomTooltipPayloadItem {
    value?: number;
    name?: string;
    payload?: ChartDataPoint;
}

interface CustomTooltipProps {
    active?: boolean;
    payload?: CustomTooltipPayloadItem[];
    label?: string;
    valuePrefix?: string;
    valueSuffix?: string;
}

function NeoTooltip({
    active,
    payload,
    label,
    valuePrefix = "",
    valueSuffix = "",
}: CustomTooltipProps) {
    if (!active || !payload || payload.length === 0) return null;
    const item = payload[0];
    const displayLabel = label || item?.payload?.label || item?.name || "";
    const val = Number(item?.value ?? 0);

    return (
        <div className="rounded-lg border-[1.5px] border-[#111827] bg-white px-3 py-2 text-xs shadow-[3px_3px_0px_#111827]">
            <p className="font-mono-data text-[10px] font-bold uppercase text-slate-500">
                {displayLabel}
            </p>
            <p className="mt-0.5 font-mono-data text-sm font-bold text-[#111827]">
                {valuePrefix}
                {val.toLocaleString()}
                {valueSuffix}
            </p>
        </div>
    );
}

/**
 * Recharts Area Chart with Refined Neo-Brutalist Editorial styling
 * (Ideal for Revenue & Earnings growth curves).
 */
export function NeoAreaChart({
    title,
    subtitle,
    data,
    color,
    barColor = "#4f46e5",
    valuePrefix = "",
    valueSuffix = "",
    emptyMessage = "No chart data available yet.",
}: BaseChartProps) {
    const strokeColor = color || barColor;
    const gradientId = `neo-area-${title.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`;

    return (
        <div className="neo-card flex h-full flex-col bg-white p-5 sm:p-6">
            <div className="mb-4 border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-[#111827]">
                    {title}
                </h3>
                {subtitle && (
                    <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
                )}
            </div>

            {data.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-12 text-center text-sm text-slate-500">
                    {emptyMessage}
                </div>
            ) : (
                <div className="h-64 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={data}
                            margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                        >
                            <defs>
                                <linearGradient
                                    id={gradientId}
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor={strokeColor}
                                        stopOpacity={0.32}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor={strokeColor}
                                        stopOpacity={0.03}
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="4 4"
                                stroke="#e2e8f0"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="label"
                                tick={{
                                    fill: "#475569",
                                    fontSize: 11,
                                    fontFamily: "var(--font-mono)",
                                }}
                                axisLine={{ stroke: "#111827", strokeWidth: 1.5 }}
                                tickLine={false}
                                dy={6}
                            />
                            <YAxis
                                tick={{
                                    fill: "#475569",
                                    fontSize: 11,
                                    fontFamily: "var(--font-mono)",
                                }}
                                axisLine={false}
                                tickLine={false}
                                width={48}
                                tickFormatter={(v: number) =>
                                    `${valuePrefix}${v}${valueSuffix}`
                                }
                            />
                            <Tooltip
                                content={
                                    <NeoTooltip
                                        valuePrefix={valuePrefix}
                                        valueSuffix={valueSuffix}
                                    />
                                }
                            />
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke={strokeColor}
                                strokeWidth={2.5}
                                fill={`url(#${gradientId})`}
                                activeDot={{
                                    r: 6,
                                    fill: "#facc15",
                                    stroke: "#111827",
                                    strokeWidth: 2,
                                }}
                                dot={{
                                    r: 4,
                                    fill: "#ffffff",
                                    stroke: "#111827",
                                    strokeWidth: 1.5,
                                }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}

/**
 * Recharts Bar Chart with crisp #111827 Neo-Brutalist strokes,
 * bounded bar widths (never stretches into a giant block), and Y-axis gridlines.
 */
export function NeoBarChart({
    title,
    subtitle,
    data,
    color,
    barColor = "#2dd4bf",
    valuePrefix = "",
    valueSuffix = "",
    emptyMessage = "No chart data available yet.",
}: BaseChartProps) {
    const fillColor = color || barColor;

    return (
        <div className="neo-card flex h-full flex-col bg-white p-5 sm:p-6">
            <div className="mb-4 border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-[#111827]">
                    {title}
                </h3>
                {subtitle && (
                    <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
                )}
            </div>

            {data.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-12 text-center text-sm text-slate-500">
                    {emptyMessage}
                </div>
            ) : (
                <div className="h-64 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                        >
                            <CartesianGrid
                                strokeDasharray="4 4"
                                stroke="#e2e8f0"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="label"
                                tick={{
                                    fill: "#475569",
                                    fontSize: 11,
                                    fontFamily: "var(--font-mono)",
                                }}
                                axisLine={{ stroke: "#111827", strokeWidth: 1.5 }}
                                tickLine={false}
                                dy={6}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{
                                    fill: "#475569",
                                    fontSize: 11,
                                    fontFamily: "var(--font-mono)",
                                }}
                                axisLine={false}
                                tickLine={false}
                                width={42}
                                tickFormatter={(v: number) =>
                                    `${valuePrefix}${v}${valueSuffix}`
                                }
                            />
                            <Tooltip
                                cursor={{ fill: "rgba(250, 204, 21, 0.14)" }}
                                content={
                                    <NeoTooltip
                                        valuePrefix={valuePrefix}
                                        valueSuffix={valueSuffix}
                                    />
                                }
                            />
                            <Bar
                                dataKey="value"
                                fill={fillColor}
                                stroke="#111827"
                                strokeWidth={1.5}
                                radius={[6, 6, 0, 0]}
                                maxBarSize={42}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}

/**
 * Recharts Donut Pie Chart with color-coded PixelMart palette & interactive legend
 * (Ideal for Category Distribution breakdown).
 */
export function NeoCategoryDonutChart({
    title,
    subtitle,
    data,
    emptyMessage = "No category distribution data yet.",
}: BaseChartProps) {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="neo-card flex h-full flex-col bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                    <h3 className="font-display text-base font-bold text-[#111827]">
                        {title}
                    </h3>
                    {subtitle && (
                        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
                    )}
                </div>
                {total > 0 && (
                    <span className="neo-badge bg-[#f6f4ee] text-[#111827]">
                        {total} Live Assets
                    </span>
                )}
            </div>

            {data.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-12 text-center text-sm text-slate-500">
                    {emptyMessage}
                </div>
            ) : (
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                    <div className="relative h-64 w-full md:col-span-5">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    dataKey="value"
                                    nameKey="label"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={56}
                                    outerRadius={92}
                                    paddingAngle={3}
                                    stroke="#111827"
                                    strokeWidth={1.5}
                                >
                                    {data.map((entry, idx) => (
                                        <Cell
                                            key={entry.label}
                                            fill={NEO_PALETTE[idx % NEO_PALETTE.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    content={<NeoTooltip valueSuffix=" products" />}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-display text-2xl font-bold text-[#111827]">
                                {total}
                            </span>
                            <span className="font-mono-data text-[10px] font-bold uppercase text-slate-500">
                                Assets
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:col-span-7">
                        {data.map((item, idx) => {
                            const pct =
                                total > 0 ? Math.round((item.value / total) * 100) : 0;
                            const swatch = NEO_PALETTE[idx % NEO_PALETTE.length];
                            return (
                                <div
                                    key={item.label}
                                    className="flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-[#111827]/20 bg-[#f6f4ee] px-3.5 py-2.5"
                                >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span
                                            className="h-3.5 w-3.5 shrink-0 rounded-sm border border-[#111827]"
                                            style={{ backgroundColor: swatch }}
                                        />
                                        <span className="truncate text-xs font-semibold text-[#111827]">
                                            {item.label}
                                        </span>
                                    </div>
                                    <div className="shrink-0 text-right font-mono-data text-xs font-bold text-[#111827]">
                                        {item.value}{" "}
                                        <span className="text-[10px] font-normal text-slate-500">
                                            ({pct}%)
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
