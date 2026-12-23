"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Code2,
    Layers,
    Layout,
    Palette,
    Presentation,
    ShieldCheck,
    Sparkles,
    Star,
} from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";
import { CINEMATIC_EASE } from "@/components/motion/MotionPrimitives";

const STUDIO_SLIDES = [
    {
        category: "UI Kits & Design Systems",
        slug: "ui-kits",
        title: "Monolith SaaS Design System",
        subtitle: "1,400+ Figma auto-layout components & variables",
        format: "FIG",
        price: "$59",
        rating: "4.9",
        accent: "#facc15",
        badgeText: "#111827",
        snippetHeader: "// Figma Tokens",
        snippetLine1: "radius: 12px",
        snippetLine2: "shadow: 4px 4px",
        icon: Layers,
    },
    {
        category: "Website Templates",
        slug: "website-templates",
        title: "Swiss Editorial Portfolio",
        subtitle: "Next.js 16 App Router + Framer Motion reveals",
        format: "TSX",
        price: "$49",
        rating: "5.0",
        accent: "#2dd4bf",
        badgeText: "#111827",
        snippetHeader: "// app/page.tsx",
        snippetLine1: "export default",
        snippetLine2: "EditorialSite()",
        icon: Layout,
    },
    {
        category: "Source Code Packages",
        slug: "source-code",
        title: "Pulse Next.js SaaS Starter",
        subtitle: "Stripe billing, RBAC auth & MongoDB analytics",
        format: "ZIP",
        price: "$99",
        rating: "5.0",
        accent: "#a78bfa",
        badgeText: "#111827",
        snippetHeader: "// server/api.ts",
        snippetLine1: "verifyToken()",
        snippetLine2: "verifyAdmin()",
        icon: Code2,
    },
    {
        category: "Graphics & Illustrations",
        slug: "graphics-illustrations",
        title: "Forma 3D & Vector Icons",
        subtitle: "320 geometric SVG icons + 2K transparent PNGs",
        format: "SVG",
        price: "$29",
        rating: "4.9",
        accent: "#ff6b6b",
        badgeText: "#111827",
        snippetHeader: "// assets/icons",
        snippetLine1: "stroke: 1.5px",
        snippetLine2: "grid: 24x24px",
        icon: Palette,
    },
    {
        category: "E-Books & Guides",
        slug: "ebooks-guides",
        title: "Production TypeScript Guide",
        subtitle: "260-page full-stack architecture handbook",
        format: "PDF",
        price: "$24",
        rating: "4.8",
        accent: "#4f46e5",
        badgeText: "#ffffff",
        snippetHeader: "// Chapter 04",
        snippetLine1: "MongoDB",
        snippetLine2: "Aggregations",
        icon: BookOpen,
    },
    {
        category: "Presentation Templates",
        slug: "presentations",
        title: "Series A Investor Pitch Deck",
        subtitle: "80 modular slides with traction & GTM charts",
        format: "FIG",
        price: "$45",
        rating: "4.9",
        accent: "#facc15",
        badgeText: "#111827",
        snippetHeader: "// Deck v2.0",
        snippetLine1: "16:9 Widescreen",
        snippetLine2: "80 Master Slides",
        icon: Presentation,
    },
];

export function HeroSection() {
    const heroRef = useRef<HTMLElement>(null);
    const [videoReady, setVideoReady] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    // Cycle category-wise studio preview smoothly every 2.8 seconds (pauses on hover)
    useEffect(() => {
        if (isPaused) return;
        const timer = window.setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % STUDIO_SLIDES.length);
        }, 2800);
        return () => window.clearInterval(timer);
    }, [isPaused]);

    // Subtle scroll-linked parallax offsets for floating asset pills
    const pillTopY = useTransform(scrollYProgress, [0, 1], [0, -24]);
    const pillBottomY = useTransform(scrollYProgress, [0, 1], [0, 20]);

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
                        className="relative py-4 lg:col-span-5"
                    >
                        {/* Top Scroll-Linked Parallax Asset Pill */}
                        <motion.div
                            style={{ y: pillTopY }}
                            className="neo-card absolute -left-3 -top-2 z-20 hidden items-center gap-2 bg-[#2dd4bf] px-3.5 py-2 sm:inline-flex"
                        >
                            <Palette className="h-4 w-4 text-[#111827]" />
                            <span className="font-mono-data text-xs font-bold text-[#111827]">
                                FIGMA + DESIGN SYSTEMS
                            </span>
                        </motion.div>

                        {/* Live Studio Preview Window */}
                        <div
                            className="neo-card overflow-hidden bg-white"
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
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
                                    0{activeSlide + 1}/0{STUDIO_SLIDES.length}
                                </span>
                            </div>

                            {/* Studio Showcase Viewport (60fps GPU Horizontal Track + Subtle Video Layer) */}
                            <div
                                className="relative aspect-[16/10] w-full overflow-hidden bg-[#111827]"
                                style={{
                                    backgroundImage:
                                        "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
                                    backgroundSize: "18px 18px",
                                }}
                            >
                                {/* Layer 1: All 6 slides mounted in a single GPU-composited track (zero remount, zero ghosting) */}
                                <motion.div
                                    className="flex h-full w-full will-change-transform"
                                    animate={{ x: `-${activeSlide * 100}%` }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 200,
                                        damping: 28,
                                        mass: 0.9,
                                    }}
                                >
                                    {STUDIO_SLIDES.map((slide) => {
                                        const SlideIcon = slide.icon;
                                        return (
                                            <div
                                                key={slide.slug}
                                                className="flex h-full w-full shrink-0 flex-col justify-between gap-2.5 p-4"
                                            >
                                                {/* Top Mini Studio Cards */}
                                                <div className="grid grid-cols-12 gap-2.5">
                                                    <div
                                                        className="col-span-7 rounded-lg border-[1.5px] border-[#111827] bg-[#f6f4ee] p-3"
                                                        style={{
                                                            boxShadow: `3px 3px 0px ${slide.accent}`,
                                                        }}
                                                    >
                                                        <div className="flex items-center justify-between gap-1">
                                                            <span className="inline-flex items-center gap-1 truncate font-mono-data text-[10px] font-bold uppercase text-[#111827]">
                                                                <SlideIcon className="h-3 w-3 shrink-0 text-[#4f46e5]" />
                                                                <span className="truncate">
                                                                    {slide.category}
                                                                </span>
                                                            </span>
                                                            <span className="inline-flex shrink-0 items-center gap-0.5 font-mono-data text-[10px] font-bold text-[#111827]">
                                                                <Star className="h-3 w-3 fill-[#facc15] text-[#111827]" />
                                                                {slide.rating}
                                                            </span>
                                                        </div>
                                                        <p className="mt-2 truncate font-display text-xs font-bold text-[#111827]">
                                                            {slide.title}
                                                        </p>
                                                        <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-600">
                                                            {slide.subtitle}
                                                        </p>
                                                        <div className="mt-2.5 flex items-center gap-1.5">
                                                            <span className="h-3.5 w-3.5 rounded border border-[#111827] bg-[#4f46e5]" />
                                                            <span className="h-3.5 w-3.5 rounded border border-[#111827] bg-[#facc15]" />
                                                            <span className="h-3.5 w-3.5 rounded border border-[#111827] bg-[#2dd4bf]" />
                                                            <span className="h-3.5 w-3.5 rounded border border-[#111827] bg-[#ff6b6b]" />
                                                            <span className="ml-auto font-mono-data text-xs font-bold text-[#111827]">
                                                                {slide.price}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div
                                                        className="col-span-5 flex flex-col justify-between rounded-lg border-[1.5px] bg-slate-900/95 p-3 font-mono-data text-[10px] text-slate-200"
                                                        style={{ borderColor: slide.accent }}
                                                    >
                                                        <div>
                                                            <p
                                                                className="font-bold"
                                                                style={{ color: slide.accent }}
                                                            >
                                                                {slide.snippetHeader}
                                                            </p>
                                                            <p className="mt-1 text-slate-400">
                                                                {slide.snippetLine1}
                                                            </p>
                                                            <p className="text-white">
                                                                {slide.snippetLine2}
                                                            </p>
                                                        </div>
                                                        <div className="mt-2 flex items-center justify-between border-t border-slate-700 pt-1.5 text-[9px] text-slate-300">
                                                            <span>{slide.format}</span>
                                                            <span className="text-[#2dd4bf]">
                                                                VERIFIED
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Bottom Category Highlight Strip */}
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    <Link
                                                        href={`/explore?category=${slide.slug}`}
                                                        className="rounded-lg border-[1.5px] border-[#111827] bg-white/95 p-2.5 transition-colors hover:bg-[#f6f4ee]"
                                                    >
                                                        <p className="font-mono-data text-[10px] font-bold uppercase text-[#4f46e5]">
                                                            CATEGORY PREVIEW
                                                        </p>
                                                        <p className="mt-0.5 truncate text-xs font-bold text-[#111827]">
                                                            {slide.category}
                                                        </p>
                                                    </Link>
                                                    <div
                                                        className="rounded-lg border-[1.5px] border-[#111827] p-2.5"
                                                        style={{
                                                            backgroundColor: slide.accent,
                                                            color: slide.badgeText,
                                                        }}
                                                    >
                                                        <p className="font-mono-data text-[10px] font-bold uppercase opacity-85">
                                                            INSTANT LICENSE
                                                        </p>
                                                        <p className="mt-0.5 truncate text-xs font-bold">
                                                            Protected {slide.format} Delivery
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </motion.div>

                                {/* Layer 2: Optional Subtle Auto-Looping Muted Video (Fades in only when playable) */}
                                <video
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    onCanPlay={() => setVideoReady(true)}
                                    onError={() => setVideoReady(false)}
                                    aria-label="PixelMart digital asset studio showcase"
                                    className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                                        videoReady ? "opacity-20 mix-blend-screen" : "opacity-0"
                                    }`}
                                >
                                    <source
                                        src="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-futuristic-devices-99786-large.mp4"
                                        type="video/mp4"
                                    />
                                </video>

                                {/* Smooth GPU Slide Progress Bar */}
                                {!isPaused && (
                                    <motion.div
                                        key={activeSlide}
                                        initial={{ scaleX: 0 }}
                                        animate={{ scaleX: 1 }}
                                        transition={{ duration: 2.8, ease: "linear" }}
                                        className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 origin-left bg-[#facc15]"
                                    />
                                )}
                            </div>

                            {/* Window Footer Strip with Interactive Category Slide Dots */}
                            <div className="flex items-center justify-between border-t-[1.5px] border-[#111827] bg-white px-4 py-3 text-xs">
                                <div className="flex items-center gap-1.5" role="tablist" aria-label="Category preview slides">
                                    {STUDIO_SLIDES.map((slide, idx) => (
                                        <button
                                            key={slide.slug}
                                            type="button"
                                            onClick={() => setActiveSlide(idx)}
                                            aria-label={`Preview ${slide.category}`}
                                            title={slide.category}
                                            className={`h-2.5 rounded-full border border-[#111827] transition-all ${
                                                idx === activeSlide
                                                    ? "w-6 bg-[#4f46e5]"
                                                    : "w-2.5 bg-slate-200 hover:bg-[#facc15]"
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className="font-mono-data font-semibold text-slate-600">
                                    ZIP · FIG · PDF · TSX
                                </span>
                            </div>
                        </div>

                        {/* Bottom Scroll-Linked Parallax Asset Pill */}
                        <motion.div
                            style={{ y: pillBottomY }}
                            className="neo-card absolute -bottom-2 -right-2 z-20 hidden items-center gap-2 bg-[#a78bfa] px-3.5 py-2 sm:inline-flex"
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
