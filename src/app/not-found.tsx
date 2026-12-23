import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
    return (
        <div className="bg-archival-grid flex min-h-screen items-center justify-center px-4 py-16">
            <div className="neo-card w-full max-w-lg bg-white p-8 text-center sm:p-10">
                <div className="mx-auto inline-block rounded-xl border-[1.5px] border-[#111827] bg-[#facc15] px-5 py-2 font-mono-data text-4xl font-bold text-[#111827] shadow-[4px_4px_0px_#111827]">
                    404
                </div>
                <h1 className="mt-5 font-display text-2xl font-bold text-[#111827] sm:text-3xl">
                    Page Not Found
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    The digital asset or route you are looking for does not exist or may
                    have been moved.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link href="/" className="neo-btn neo-btn-primary">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Home
                    </Link>
                    <Link href="/explore" className="neo-btn neo-btn-yellow">
                        <Compass className="h-4 w-4" />
                        Explore Marketplace
                    </Link>
                </div>
            </div>
        </div>
    );
}
