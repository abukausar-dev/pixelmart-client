import React, { Suspense } from "react";
import { PaymentCancelledClient } from "@/components/checkout/PaymentCancelledClient";

export default function PaymentCancelledPage() {
    return (
        <Suspense
            fallback={
                <div className="bg-archival-grid flex min-h-[70vh] items-center justify-center">
                    <div className="neo-card bg-white px-8 py-6 font-display font-bold text-[#111827]">
                        Loading checkout status...
                    </div>
                </div>
            }
        >
            <PaymentCancelledClient />
        </Suspense>
    );
}
