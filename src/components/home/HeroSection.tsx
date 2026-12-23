"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
    ArrowRight,
    CheckCircle2,
    Code2,
    Layers,
    Palette,
    ShieldCheck,
    Sparkles,
} from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";
import { CINEMATIC_EASE } from "@/components/motion/MotionPrimitives";

export function HeroSection() {
    const heroRef = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    // Subtle scroll-linked parallax offsets for floating asset pills
    const pillTopY = useTransform(scrollYProgress, [0, 1], [0, -28]);
    const pillBottomY = useTransform(scrollYProgress, [0, 1], [0, 24]);

    return (
        <section
            ref={heroRef}
            className="bg-archival-grid relative overflow-hidden border-b-[1.5px] border-[#111827] py-14 sm:py-20 lg:py-24"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    {/* Left Column: Editorial Value Prop + Reusable Search */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
                        className="lg:col-span-7"
                    >
                        <div className="mb-5 inline-flex items-center gap-2">
                            <span className="neo-badge bg-[#facc15] text-[#111827]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Curated Digital Marketplace
                            </span>
                            <span className="neo-badge bg-white text-[#111827]">
                                Instant Downloads
                            </span>
                        </div>

                        <h1 className="font-display text-4xl font-bold tracking-tight text-[#111827] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                            Ship faster with{" "}
                            <span className="inline-block border-[1.5px] border-[#111827] bg-[#facc15] px-2.5 py-0.5 shadow-[3px_3px_0px_#111827]">
                                verified
                            </span>{" "}
                            digital assets.
                        </h1>

                        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
                            Discover production-ready UI kits, Next.js templates, source-code
                            packages, icon systems, and creative resources built by vetted
                            independent studios.
                        </p>

                        {/* Reusable Search Integration -> /explore?q=<keyword> */}
                        <div className="mt-7 max-w-xl">
                            <SearchBar
                                size="lg"
                                placeholder="Search UI kits, templates, Figma, Next.js, icons..."
                                buttonLabel="Search"
                            />
                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                                <span className="font-mono-data font-bold uppercase text-[#111827]">
                                    Popular:
                                </span>
                                {["SaaS UI Kit", "Next.js", "Figma", "3D Icons"].map(
                                    (term) => (
                                        <Link
                                            key={term}
                                            href={`/explore?q=${encodeURIComponent(term)}`}
                                            className="rounded-md border border-[#111827]/30 bg-white px-2.5 py-1 font-medium text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#facc15]"
                                        >
                                            {term}
                                        </Link>
                                    )
                                )}
                            </div>
                        </div>

                        {/* Primary & Secondary CTAs */}
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link href="/explore" className="neo-btn neo-btn-primary px-6 py-3">
                                Explore Marketplace
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href="/become-a-seller"
                                className="neo-btn neo-btn-outline px-6 py-3"
                            >
                                Start Selling (90% Payout)
                            </Link>
                        </div>

                        {/* Trust Highlights */}
                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-700">
                            <span className="inline-flex items-center gap-1.5">
                                <ShieldCheck className="h-4 w-4 text-[#4f46e5]" />
                                Backend-Verified Checkout
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-[#0d9488]" />
                                Admin-Reviewed Assets
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Layers className="h-4 w-4 text-[#111827]" />
                                Lifetime Version Updates
                            </span>
                        </div>
                    </motion.div>

                    {/* Right Column: Neo-Brutalist Live Studio Preview Window + Parallax Pills */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, delay: 0.1, ease: CINEMATIC_EASE }}
                        className="relative lg:col-span-5"
                    >
                        {/* Top Scroll-Linked Parallax Asset Pill */}
                        <motion.div
                            style={{ y: pillTopY }}
                            className="neo-card absolute -left-3 -top-5 z-20 hidden items-center gap-2 bg-[#2dd4bf] px-3.5 py-2 sm:inline-flex"
                        >
                            <Palette className="h-4 w-4 text-[#111827]" />
                            <span className="font-mono-data text-xs font-bold text-[#111827]">
                                FIGMA + DESIGN SYSTEMS
                            </span>
                        </motion.div>

                        {/* Live Studio Preview Window */}
                        <div className="neo-card overflow-hidden bg-white">
                            {/* Window Chrome Header */}
                            <div className="flex items-center justify-between border-b-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-2.5">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-3 w-3 rounded-full border border-[#111827] bg-[#ff6b6b]" />
                                    <span className="h-3 w-3 rounded-full border border-[#111827] bg-[#facc15]" />
                                    <span className="h-3 w-3 rounded-full border border-[#111827] bg-[#2dd4bf]" />
                                </div>
                                <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#111827]">
                                    STUDIO_PREVIEW.MP4
                                </span>
                                <span className="neo-badge bg-[#2dd4bf] px-2 py-0.5 text-[10px] text-[#111827]">
                                    LIVE
                                </span>
                            </div>

                            {/* Video Viewport with Crisp Architectural Studio Backdrop */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111827]">
                                <video
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    aria-label="PixelMart digital asset studio showcase"
                                    className="h-full w-full object-cover opacity-85"
                                >
                                    <source
                                        src="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-futuristic-devices-99786-large.mp4"
                                        type="video/mp4"
                                    />
                                </video>

                                {/* Editorial Overlay Grid & Asset Preview Cards */}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111827]/90 via-[#111827]/25 to-transparent p-4 flex flex-col justify-end">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div className="rounded-lg border-[1.5px] border-[#111827] bg-white/95 p-2.5">
                                            <p className="font-mono-data text-[10px] font-bold uppercase text-[#4f46e5]">
                                                UI KITS & TEMPLATES
                                            </p>
                                            <p className="mt-0.5 text-xs font-bold text-[#111827]">
                                                Production React + Figma
                                            </p>
                                        </div>
                                        <div className="rounded-lg border-[1.5px] border-[#111827] bg-[#facc15] p-2.5">
                                            <p className="font-mono-data text-[10px] font-bold uppercase text-[#111827]">
                                                INSTANT LICENSE
                                            </p>
                                            <p className="mt-0.5 text-xs font-bold text-[#111827]">
                                                Protected ZIP Delivery
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Window Footer Strip */}
                            <div className="flex items-center justify-between border-t-[1.5px] border-[#111827] bg-white px-4 py-3 text-xs">
                                <span className="font-mono-data font-bold text-[#111827]">
                                    6 ASSET CATEGORIES
                                </span>
                                <span className="font-mono-data font-semibold text-slate-600">
                                    ZIP · FIG · PDF · TSX
                                </span>
                            </div>
                        </div>

                        {/* Bottom Scroll-Linked Parallax Asset Pill */}
                        <motion.div
                            style={{ y: pillBottomY }}
                            className="neo-card absolute -bottom-5 -right-2 z-20 hidden items-center gap-2 bg-[#a78bfa] px-3.5 py-2 sm:inline-flex"
                        >
                            <Code2 className="h-4 w-4 text-[#111827]" />
                            <span className="font-mono-data text-xs font-bold text-[#111827]">
                                NEXT.JS + SOURCE CODE
                            </span>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
