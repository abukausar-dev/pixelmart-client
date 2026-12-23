import React from "react";

const TERMS = [
    {
        title: "1. Digital Product Licensing",
        body: "Purchasing a digital asset on PixelMart grants you a non-exclusive, worldwide license to use the downloaded files in personal and commercial projects. Redistributing, reselling, or sharing the raw source package as a competing marketplace asset is strictly prohibited.",
    },
    {
        title: "2. Creator Submissions & Moderation",
        body: "Every product submitted by a Seller enters pending moderation and must be approved by a PixelMart Administrator before public listing. Critical updates to approved listings automatically return to pending review to protect buyer quality.",
    },
    {
        title: "3. Platform Commission & Earnings",
        body: "PixelMart applies a transparent 10% platform commission on verified paid orders. Sellers retain 90% net earnings on every confirmed sale.",
    },
    {
        title: "4. Verified Reviews & Account Conduct",
        body: "Only verified purchasers may submit reviews (1 review per purchased product). Sellers may not review their own listings. Administrators reserve the right to hide violating reviews with a documented moderation reason or block accounts that abuse platform rules.",
    },
];

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-12">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <span className="neo-badge bg-[#facc15] text-[#111827]">
                        Marketplace Agreement
                    </span>
                    <h1 className="neo-section-heading mt-3">Terms & Conditions</h1>
                    <p className="mt-2 font-mono-data text-xs font-bold uppercase text-slate-600">
                        Effective Date: January 2026
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
                <div className="neo-card space-y-6 bg-white p-6 sm:p-10">
                    {TERMS.map((item) => (
                        <div key={item.title}>
                            <h2 className="font-display text-lg font-bold text-[#111827]">
                                {item.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-700">
                                {item.body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
