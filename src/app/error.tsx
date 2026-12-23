"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="bg-archival-grid flex min-h-screen items-center justify-center px-4 py-16">
            <div className="neo-card w-full max-w-lg bg-white p-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]">
                    <AlertTriangle className="h-7 w-7 text-[#111827]" />
                </div>
                <span className="neo-badge bg-[#f6f4ee] text-[#111827]">
                    Runtime Error
                </span>
                <h1 className="mt-3 font-display text-2xl font-bold text-[#111827]">
                    Something went wrong
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    {error?.message ||
                        "An unexpected error occurred while rendering this page."}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={reset}
                        className="neo-btn neo-btn-primary"
                    >
                        <RotateCcw className="h-4 w-4" />
                        Try Again
                    </button>
                    <Link href="/" className="neo-btn neo-btn-outline">
                        <Home className="h-4 w-4" />
                        Back Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
