import React from "react";

const SECTIONS = [
    {
        title: "1. Information We Collect",
        body: "When you register an account on PixelMart, we collect your name, email address, optional profile photo, and optional phone/bio fields. Sellers who apply for creator storefronts additionally provide a store name, description, and optional portfolio URL.",
    },
    {
        title: "2. Payment Security & Zero Card Storage",
        body: "All checkout payments are processed exclusively through our PCI-compliant payment gateway (Stripe / SSLCommerz). PixelMart never stores raw credit card numbers, CVV codes, or payment credentials on our servers. We store only sanitized transaction references and payment verification statuses.",
    },
    {
        title: "3. Protected Digital Asset Access",
        body: "Private digital product storage keys are never exposed in public catalog responses. Download access is verified on every request against your authenticated user identity and confirmed paid orders.",
    },
    {
        title: "4. Account Control & Data Rights",
        body: "You may update your profile details at any time from your account dashboard. For account deletion or privacy inquiries, contact support@pixelmart.dev.",
    },
];

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-12">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <span className="neo-badge bg-white text-[#111827]">
                        Legal Documentation
                    </span>
                    <h1 className="neo-section-heading mt-3">Privacy Policy</h1>
                    <p className="mt-2 font-mono-data text-xs font-bold uppercase text-slate-600">
                        Effective Date: January 2026
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
                <div className="neo-card space-y-6 bg-white p-6 sm:p-10">
                    {SECTIONS.map((sec) => (
                        <div key={sec.title}>
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                {sec.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-700">
                                {sec.body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
