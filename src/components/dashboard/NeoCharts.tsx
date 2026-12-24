"use client";

import React, { useState } from "react";

export interface ChartDataPoint {
    label: string;
    value: number;
    secondaryValue?: number;
}

interface NeoBarChartProps {
    title: string;
    subtitle?: string;
    data: ChartDataPoint[];
    barColor?: string;
    valuePrefix?: string;
    valueSuffix?: string;
    emptyMessage?: string;
}

/**
 * Responsive Neo-Brutalist SVG Bar Chart styled with #111827 ink strokes
 * and PixelMart palette fills. Zero external runtime dependencies.
 */
export function NeoBarChart({
    title,
    subtitle,
    data,
    barColor = "#4f46e5",
    valuePrefix = "",
    valueSuffix = "",
    emptyMessage = "No chart data available yet.",
}: NeoBarChartProps) {
    const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

    const maxVal = Math.max(1, ...data.map((d) => d.value));

    return (
        <div className="neo-card flex h-full flex-col bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                    <h3 className="font-display text-base font-bold text-[#111827]">
                        {title}
                    </h3>
                    {subtitle && (
                        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
                    )}
                </div>
                {hoveredIdx !== null && data[hoveredIdx] && (
                    <span className="neo-badge bg-[#facc15] text-[#111827]">
                        {data[hoveredIdx].label}: {valuePrefix}
                        {data[hoveredIdx].value.toLocaleString()}
                        {valueSuffix}
                    </span>
                )}
            </div>

            {data.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-12 text-center text-sm text-slate-500">
                    {emptyMessage}
                </div>
            ) : (
                <div className="mt-auto pt-2">
                    <div className="flex h-52 items-end gap-2 sm:gap-3">
                        {data.map((item, idx) => {
                            const pct = Math.max(
                                6,
                                Math.round((item.value / maxVal) * 100)
                            );
                            const isHovered = hoveredIdx === idx;
                            return (
                                <div
                                    key={item.label}
                                    onMouseEnter={() => setHoveredIdx(idx)}
                                    onMouseLeave={() => setHoveredIdx(null)}
                                    className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                                >
                                    <span className="font-mono-data text-[10px] font-bold text-[#111827]">
                                        {valuePrefix}
                                        {item.value}
                                        {valueSuffix}
                                    </span>
                                    <div className="flex w-full flex-1 items-end">
                                        <div
                                            className="w-full rounded-t-md border-[1.5px] border-[#111827] transition-all duration-200"
                                            style={{
                                                height: `${pct}%`,
                                                backgroundColor: isHovered
                                                    ? "#facc15"
                                                    : barColor,
                                                boxShadow: isHovered
                                                    ? "3px 3px 0px #111827"
                                                    : "2px 2px 0px #111827",
                                            }}
                                        />
                                    </div>
                                    <span className="w-full truncate text-center font-mono-data text-[10px] font-semibold text-slate-600">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
