"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
    ArrowRight,
    ArrowUpRight,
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

const SHOWCASE_ASSETS = [
    {
        shortLabel: "UI Kits",
        category: "UI Kits & Design Systems",
        slug: "ui-kits",
        title: "Monolith SaaS Design System",
        subtitle: "1,400+ Figma auto-layout components & dark/light tokens",
        format: "FIG",
        price: "$59",
        rating: "4.9",
        accent: "#facc15",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&q=85",
        icon: Layers,
    },
    {
        shortLabel: "Templates",
        category: "Website Templates",
        slug: "website-templates",
        title: "Swiss Editorial Portfolio Template",
        subtitle: "Next.js App Router + Tailwind + Framer Motion reveals",
        format: "TSX",
        price: "$49",
        rating: "5.0",
        accent: "#2dd4bf",
        image: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=900&q=85",
        icon: Layout,
    },
    {
        shortLabel: "Code",
        category: "Source Code Packages",
        slug: "source-code",
        title: "Pulse Next.js 16 SaaS Starter",
        subtitle: "Full-stack Stripe billing, RBAC auth & MongoDB analytics",
        format: "ZIP",
        price: "$99",
        rating: "5.0",
        accent: "#a78bfa",
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&q=85",
        icon: Code2,
    },
    {
        shortLabel: "Icons",
        category: "Graphics & Illustrations",
        slug: "graphics-illustrations",
        title: "Forma 3D & Editorial Icon Pack",
        subtitle: "320 geometric SVG & 2K PNG icons for fintech and AI",
        format: "SVG",
        price: "$29",
        rating: "4.9",
        accent: "#ff6b6b",
        image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&q=85",
        icon: Palette,
    },
    {
        shortLabel: "Guides",
        category: "E-Books & Guides",
        slug: "ebooks-guides",
        title: "Production TypeScript Architecture",
        subtitle: "260-page engineering handbook with real-world patterns",
        format: "PDF",
        price: "$24",
        rating: "4.8",
        accent: "#4f46e5",
        image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&q=85",
        icon: BookOpen,
    },
    {
        shortLabel: "Decks",
        category: "Presentation Templates",
        slug: "presentations",
        title: "Series A Investor Pitch Deck Kit",
        subtitle: "80 modular 16:9 widescreen slides with traction charts",
        format: "FIG",
        price: "$45",
        rating: "4.9",
        accent: "#facc15",
        image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=900&q=85",
        icon: Presentation,
    },
];

const LOOP_SLIDES = [...SHOWCASE_ASSETS, SHOWCASE_ASSETS[0]];

export function HeroSection() {
    const heroRef = useRef<HTMLElement>(null);
    const [trackIndex, setTrackIndex] = useState(0);
    const [instantReset, setInstantReset] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    // Auto-cycle forward in a seamless circular loop every 3.5s (pauses on hover)
    useEffect(() => {
        if (isPaused) return;
        const timer = window.setInterval(() => {
            setInstantReset(false);
            setTrackIndex((prev) =>
                prev >= SHOWCASE_ASSETS.length ? 1 : prev + 1
            );
        }, 3500);
        return () => window.clearInterval(timer);
    }, [isPaused]);

    const pillTopY = useTransform(scrollYProgress, [0, 1], [0, -20]);
    const activeSlide = trackIndex % SHOWCASE_ASSETS.length;
    const current = SHOWCASE_ASSETS[activeSlide] ?? SHOWCASE_ASSETS[0];
    const CurrentIcon = current.icon;

    const handleSelectSlide = (idx: number) => {
        setInstantReset(false);
        setTrackIndex(idx);
    };

    const handleTrackAnimationComplete = () => {
        if (trackIndex === SHOWCASE_ASSETS.length) {
            // Silently snap from cloned slide 6 back to identical slide 0 (zero visual rewind)
            setInstantReset(true);
            setTrackIndex(0);
        }
    };

    return (
        <section
            ref={heroRef}
            className="bg-archival-grid relative overflow-hidden border-b-[1.5px] border-[#111827] py-14 sm:py-20 lg:py-24"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
                    {/* Left Column: Editorial Headline + Reusable Search + CTAs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
                        className="lg:col-span-7"
                    >
                        <div className="mb-5 inline-flex flex-wrap items-center gap-2">
                            <span className="neo-badge bg-[#facc15] text-[#111827]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Curated Digital Marketplace
                            </span>
                            <span className="neo-badge bg-white text-[#111827]">
                                Instant Downloads
                            </span>
                        </div>

                        <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#111827] sm:text-5xl lg:text-[3.5rem]">
                            Ship faster with{" "}
                            <span className="relative inline-block">
                                <span className="relative z-10 px-1.5">verified</span>
                                <span
                                    aria-hidden="true"
                                    className="absolute inset-0 -z-0 -rotate-1 rounded-md border-[1.5px] border-[#111827] bg-[#facc15]"
                                />
                            </span>{" "}
                            digital assets.
                        </h1>

                        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
                            Discover production-ready UI kits, Next.js templates, source-code
                            packages, icon systems, and creative resources built by vetted
                            independent studios.
                        </p>

                        {/* Reusable Marketplace Search */}
                        <div className="mt-7 max-w-2xl">
                            <SearchBar
                                placeholder="Search UI kits, templates, Figma, Next.js, icons..."
                                size="lg"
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

                    {/* Right Column: Interactive Real-Artwork Asset Showcase */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, delay: 0.1, ease: CINEMATIC_EASE }}
                        className="relative lg:col-span-5"
                    >
                        {/* Subtle Parallax Verified Pill */}
                        <motion.div
                            style={{ y: pillTopY }}
                            className="neo-card absolute -left-3 -top-3 z-20 hidden items-center gap-2 bg-[#2dd4bf] px-3 py-1.5 sm:inline-flex"
                        >
                            <CurrentIcon className="h-3.5 w-3.5 text-[#111827]" />
                            <span className="font-mono-data text-[11px] font-bold uppercase text-[#111827]">
                                {current.category}
                            </span>
                        </motion.div>

                        <div
                            className="neo-card overflow-hidden bg-white"
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
                            {/* High-Res Visual Artwork Track (Seamless Forward Circular Loop) */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden border-b-[1.5px] border-[#111827] bg-slate-900">
                                <motion.div
                                    className="flex h-full w-full will-change-transform"
                                    animate={{ x: `-${trackIndex * 100}%` }}
                                    transition={
                                        instantReset
                                            ? { duration: 0 }
                                            : {
                                                  type: "spring",
                                                  stiffness: 220,
                                                  damping: 30,
                                                  mass: 0.9,
                                              }
                                    }
                                    onAnimationComplete={handleTrackAnimationComplete}
                                >
                                    {LOOP_SLIDES.map((asset, slideIdx) => (
                                        <div
                                            key={`${asset.slug}-${slideIdx}`}
                                            className="relative h-full w-full shrink-0"
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={asset.image}
                                                alt={asset.title}
                                                className="h-full w-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/75 via-[#111827]/15 to-transparent" />
                                            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                                                <div className="min-w-0">
                                                    <span
                                                        className="inline-block rounded-md border border-[#111827] px-2 py-0.5 font-mono-data text-[10px] font-bold uppercase text-[#111827]"
                                                        style={{
                                                            backgroundColor: asset.accent,
                                                        }}
                                                    >
                                                        {asset.format} · Verified
                                                    </span>
                                                    <p className="mt-1.5 truncate font-display text-base font-bold text-white">
                                                        {asset.title}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-200">
                                                        {asset.subtitle}
                                                    </p>
                                                </div>
                                                <div className="shrink-0 rounded-lg border-[1.5px] border-[#111827] bg-white px-2.5 py-1.5 text-right shadow-[2px_2px_0px_#111827]">
                                                    <p className="font-mono-data text-sm font-extrabold leading-none text-[#111827]">
                                                        {asset.price}
                                                    </p>
                                                    <p className="mt-1 inline-flex items-center gap-0.5 font-mono-data text-[10px] font-bold text-slate-600">
                                                        <Star className="h-3 w-3 fill-[#facc15] text-[#111827]" />
                                                        {asset.rating}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </motion.div>
                            </div>

                            {/* Interactive 6-Category Switcher Bar */}
                            <div className="bg-[#f6f4ee] p-3">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {SHOWCASE_ASSETS.map((asset, idx) => {
                                        const isActive = idx === activeSlide;
                                        return (
                                            <button
                                                key={asset.slug}
                                                type="button"
                                                onClick={() => handleSelectSlide(idx)}
                                                className={`rounded-lg border-[1.5px] px-2.5 py-1 font-mono-data text-[11px] font-bold transition-all ${
                                                    isActive
                                                        ? "border-[#111827] bg-[#facc15] text-[#111827] shadow-[2px_2px_0px_#111827]"
                                                        : "border-[#111827]/20 bg-white text-slate-700 hover:border-[#111827]"
                                                }`}
                                            >
                                                {asset.shortLabel}
                                            </button>
                                        );
                                    })}
                                    <Link
                                        href={`/explore?category=${current.slug}`}
                                        className="ml-auto inline-flex items-center gap-1 font-mono-data text-[11px] font-bold uppercase text-[#4f46e5] hover:underline"
                                    >
                                        Browse
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
