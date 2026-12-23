import React, { Suspense } from "react";
import { PaymentSuccessClient } from "@/components/checkout/PaymentSuccessClient";

export default function PaymentSuccessPage() {
    return (
        <Suspense
            fallback={
                <div className="bg-archival-grid flex min-h-[70vh] items-center justify-center">
                    <div className="neo-card bg-white px-8 py-6 font-display font-bold text-[#111827]">
                        Verifying payment...
                    </div>
                </div>
            }
        >
            <PaymentSuccessClient />
        </Suspense>
    );
}
