import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Compass } from "lucide-react";

export default function PaymentFailedPage() {
    return (
        <div className="bg-archival-grid flex min-h-[75vh] items-center justify-center px-4 py-14">
            <div className="neo-card w-full max-w-lg bg-white p-8 text-center sm:p-10">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-[1.5px] border-[#111827] bg-[#ff6b6b] shadow-[4px_4px_0px_#111827]">
                    <AlertTriangle className="h-8 w-8 text-[#111827]" />
                </div>
                <span className="neo-badge bg-[#ff6b6b] text-[#111827]">
                    Payment Failed
                </span>
                <h1 className="mt-3 font-display text-3xl font-bold text-[#111827]">
                    Payment Could Not Be Completed
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Your card was not charged and your cart items are still saved. Please
                    try again or use a different payment method.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link href="/checkout" className="neo-btn neo-btn-primary">
                        <ArrowLeft className="h-4 w-4" />
                        Return to Checkout
                    </Link>
                    <Link href="/explore" className="neo-btn neo-btn-outline">
                        <Compass className="h-4 w-4" />
                        Explore Marketplace
                    </Link>
                </div>
            </div>
        </div>
    );
}
