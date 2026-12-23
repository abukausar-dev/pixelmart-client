import React from "react";

export default function GlobalLoading() {
    return (
        <div className="bg-archival-grid flex min-h-screen items-center justify-center px-4">
            <div className="neo-card flex flex-col items-center gap-4 bg-white px-8 py-7 text-center">
                <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#111827] border-t-[#facc15]" />
                <div>
                    <p className="font-display text-base font-bold text-[#111827]">
                        Loading PixelMart
                    </p>
                    <p className="font-mono-data mt-0.5 text-xs uppercase text-slate-500">
                        Preparing digital assets...
                    </p>
                </div>
            </div>
        </div>
    );
}
