import React from "react";
import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Sparkles, Users } from "lucide-react";

const PILLARS = [
    {
        icon: ShieldCheck,
        accent: "bg-[#2dd4bf]",
        title: "Curated & Moderated",
        description:
            "Every digital submission passes admin quality review before appearing in the public marketplace.",
    },
    {
        icon: Layers,
        accent: "bg-[#facc15]",
        title: "Built for Modern Stacks",
        description:
            "From Next.js 16 & Tailwind v4 templates to Figma design systems and vector packs, assets are ready for production.",
    },
    {
        icon: Users,
        accent: "bg-[#a78bfa]",
        title: "Creator-First Economics",
        description:
            "Independent designers and engineers retain 90% of every verified purchase with transparent earnings tracking.",
    },
];

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-14 sm:py-20">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <span className="neo-badge bg-[#facc15] text-[#111827]">
                        <Sparkles className="h-3.5 w-3.5" />
                        About PixelMart
                    </span>
                    <h1 className="neo-section-heading mt-4 max-w-3xl">
                        A curated digital marketplace built for builders who value craft.
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
                        PixelMart connects independent designers, full-stack engineers,
                        and digital studios with teams looking for production-ready
                        templates, UI kits, source code, and creative assets—backed by
                        server-verified checkout and protected instant delivery.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {PILLARS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.title}
                                className="neo-card flex h-full flex-col bg-white p-6"
                            >
                                <div
                                    className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-[#111827] ${item.accent}`}
                                >
                                    <Icon className="h-5 w-5 text-[#111827]" />
                                </div>
                                <h2 className="font-display text-lg font-bold text-[#111827]">
                                    {item.title}
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {item.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <div className="neo-card mt-12 flex flex-col items-start justify-between gap-6 bg-[#facc15] p-8 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-display text-2xl font-bold text-[#111827]">
                            Ready to explore or publish?
                        </h2>
                        <p className="mt-1 text-sm text-[#111827]/85">
                            Browse vetted digital assets or apply to open your creator
                            storefront today.
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-3">
                        <Link href="/explore" className="neo-btn neo-btn-dark">
                            Explore Products
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="/become-a-seller"
                            className="neo-btn neo-btn-outline"
                        >
                            Become a Seller
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
