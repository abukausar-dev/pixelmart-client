"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Compass, XCircle } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";

export function PaymentCancelledClient() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("order_id") || "";
    const { data: session } = useSession();

    useEffect(() => {
        if (!orderId || !session?.user) return;
        void apiClient("/payments/mark-cancelled", {
            method: "POST",
            body: { orderId },
            requireAuth: true,
        }).catch(() => {
            // Non-blocking cancellation sync
        });
    }, [orderId, session?.user]);

    return (
        <div className="bg-archival-grid flex min-h-[75vh] items-center justify-center px-4 py-14">
            <div className="neo-card w-full max-w-lg bg-white p-8 text-center sm:p-10">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-[1.5px] border-[#111827] bg-[#facc15] shadow-[4px_4px_0px_#111827]">
                    <XCircle className="h-8 w-8 text-[#111827]" />
                </div>
                <span className="neo-badge bg-[#facc15] text-[#111827]">
                    Checkout Cancelled
                </span>
                <h1 className="mt-3 font-display text-3xl font-bold text-[#111827]">
                    Payment Was Cancelled
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    No charge was made. Your digital assets are still waiting in your
                    cart whenever you are ready to complete checkout.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link href="/checkout" className="neo-btn neo-btn-primary">
                        <ArrowLeft className="h-4 w-4" />
                        Return to Checkout
                    </Link>
                    <Link href="/explore" className="neo-btn neo-btn-outline">
                        <Compass className="h-4 w-4" />
                        Browse More Assets
                    </Link>
                </div>
            </div>
        </div>
    );
}
