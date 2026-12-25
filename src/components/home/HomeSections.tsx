"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    ArrowRight,
    BadgeCheck,
    BookOpen,
    Code2,
    CreditCard,
    Download,
    Flame,
    Layers,
    Layout,
    Package,
    Palette,
    Presentation,
    Quote,
    ShieldCheck,
    Sparkles,
    Star,
    Store,
    TrendingUp,
    Zap,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { ProductCard } from "@/components/shared/ProductCard";
import {
    CINEMATIC_EASE,
    CinematicReveal,
} from "@/components/motion/MotionPrimitives";
import type {
    Category,
    FeaturedCreator,
    Product,
    ReviewItem,
} from "@/types/marketplace";

interface HomeSectionsResponse {
    success: boolean;
    data: {
        featured: Product[];
        trending: Product[];
        recent: Product[];
    };
}

interface CategoriesResponse {
    success: boolean;
    data: Category[];
}

interface CreatorsResponse {
    success: boolean;
    data: FeaturedCreator[];
}

interface ReviewsResponse {
    success: boolean;
    data: ReviewItem[];
}

const CATEGORY_COLORS = [
    { bg: "bg-[#facc15]", text: "text-[#111827]" },
    { bg: "bg-[#2dd4bf]", text: "text-[#111827]" },
    { bg: "bg-[#a78bfa]", text: "text-[#111827]" },
    { bg: "bg-[#ff6b6b]", text: "text-[#111827]" },
    { bg: "bg-[#4f46e5]", text: "text-white" },
    { bg: "bg-white", text: "text-[#111827]" },
];

const CATEGORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
    Layout,
    Figma: Layers,
    Code2,
    Palette,
    BookOpen,
    Presentation,
};

const HOW_IT_WORKS_STEPS = [
    {
        step: "01",
        badgeBg: "bg-[#facc15]",
        title: "Discover & Compare",
        description:
            "Filter by category, price, file format, or rating—and compare up to 3 digital products side by side.",
        icon: Sparkles,
    },
    {
        step: "02",
        badgeBg: "bg-[#2dd4bf]",
        title: "Secure Checkout",
        description:
            "Apply valid category coupons, review your transparent order summary, and complete server-verified payment.",
        icon: CreditCard,
    },
    {
        step: "03",
        badgeBg: "bg-[#a78bfa]",
        title: "Download & Build",
        description:
            "Download your assets anytime from My Purchases and stay notified whenever creators ship new versions.",
        icon: Zap,
    },
];

function ProductGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="neo-card flex h-[380px] animate-pulse flex-col overflow-hidden"
                >
                    <div className="aspect-[16/10] w-full border-b-[1.5px] border-[#111827] bg-slate-200" />
                    <div className="flex flex-1 flex-col gap-3 p-4">
                        <div className="h-3 w-1/2 rounded bg-slate-200" />
                        <div className="h-5 w-4/5 rounded bg-slate-200" />
                        <div className="h-4 w-full rounded bg-slate-100" />
                        <div className="mt-auto h-9 w-full rounded bg-slate-200" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function EmptyCatalogState({
    title,
    subtitle,
}: {
    title: string;
    subtitle: string;
}) {
    return (
        <div className="neo-card flex flex-col items-center justify-center bg-white px-6 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#facc15]">
                <Package className="h-6 w-6 text-[#111827]" />
            </div>
            <h3 className="text-lg font-bold text-[#111827]">{title}</h3>
            <p className="mt-1 max-w-md text-sm text-slate-600">{subtitle}</p>
            <Link href="/explore" className="neo-btn neo-btn-primary mt-4">
                Browse Explore Catalog
            </Link>
        </div>
    );
}

export function HomeSections() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [featured, setFeatured] = useState<Product[]>([]);
    const [trending, setTrending] = useState<Product[]>([]);
    const [recent, setRecent] = useState<Product[]>([]);
    const [creators, setCreators] = useState<FeaturedCreator[]>([]);
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const loadHomeData = async () => {
            try {
                const [catRes, prodRes, creatorRes, reviewRes] =
                    await Promise.allSettled([
                        apiClient<CategoriesResponse>("/categories"),
                        apiClient<HomeSectionsResponse>("/products/home-sections"),
                        apiClient<CreatorsResponse>("/users/featured-creators?limit=6"),
                        apiClient<ReviewsResponse>("/reviews/latest?limit=6"),
                    ]);

                if (!active) return;

                if (catRes.status === "fulfilled") {
                    setCategories(catRes.value.data || []);
                }
                if (prodRes.status === "fulfilled") {
                    setFeatured(prodRes.value.data?.featured || []);
                    setTrending(prodRes.value.data?.trending || []);
                    setRecent(prodRes.value.data?.recent || []);
                }
                if (creatorRes.status === "fulfilled") {
                    setCreators(creatorRes.value.data || []);
                }
                if (reviewRes.status === "fulfilled") {
                    setReviews(reviewRes.value.data || []);
                }
            } finally {
                if (active) setIsLoading(false);
            }
        };

        void loadHomeData();

        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="divide-y-[1.5px] divide-[#111827]">
            {/* 2. Color-Blocked Architectural Category Shelf (Full-Bleed Desktop Marquee + 2-Col Mobile Grid) */}
            <section className="bg-white py-14 sm:py-16">
                <CinematicReveal>
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <span className="neo-badge bg-[#f6f4ee] text-[#111827]">
                                    Architectural Catalog
                                </span>
                                <h2 className="neo-section-heading mt-3">
                                    Browse by Asset Category
                                </h2>
                            </div>
                            <Link
                                href="/explore"
                                className="neo-btn neo-btn-outline self-start sm:self-auto"
                            >
                                All Categories
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                                {Array.from({ length: 6 }).map((_, idx) => (
                                    <div
                                        key={idx}
                                        className="neo-card h-36 animate-pulse bg-slate-100"
                                    />
                                ))}
                            </div>
                        ) : categories.length > 0 ? (
                            /* Mobile: Clean 2-column side-by-side grid */
                            <div className="grid grid-cols-2 gap-4 md:hidden">
                                {categories.slice(0, 6).map((cat, idx) => {
                                    const palette =
                                        CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
                                    const CatIcon =
                                        CATEGORY_ICON_MAP[cat.icon || ""] || Layers;
                                    return (
                                        <Link
                                            key={cat._id}
                                            href={`/explore?category=${encodeURIComponent(
                                                cat.slug
                                            )}`}
                                            className={`neo-card neo-card-hover flex h-40 flex-col justify-between p-4 ${palette.bg} ${palette.text}`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-mono-data text-xs font-bold opacity-80">
                                                    0{idx + 1}
                                                </span>
                                                <CatIcon className="h-5 w-5 opacity-90" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold leading-tight">
                                                    {cat.name}
                                                </h3>
                                                <span className="mt-1.5 inline-flex items-center gap-1 font-mono-data text-[11px] font-bold uppercase opacity-85">
                                                    Explore
                                                    <ArrowRight className="h-3 w-3" />
                                                </span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="neo-card bg-[#f6f4ee] p-6 text-center">
                                <p className="text-sm font-semibold text-[#111827]">
                                    Categories will appear automatically once the API
                                    server is running.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Tablet & Desktop: Full-Width Edge-to-Edge Infinite Marquee */}
                    {!isLoading && categories.length > 0 && (
                        <div className="category-marquee hidden w-full overflow-hidden py-3 md:block">
                            <div className="category-marquee-track">
                                {[0, 1].map((dupIndex) => (
                                    <div
                                        key={dupIndex}
                                        aria-hidden={dupIndex === 1}
                                        className="flex shrink-0 gap-4 pr-4"
                                    >
                                        {categories.slice(0, 6).map((cat, idx) => {
                                            const palette =
                                                CATEGORY_COLORS[
                                                    idx % CATEGORY_COLORS.length
                                                ];
                                            const CatIcon =
                                                CATEGORY_ICON_MAP[cat.icon || ""] ||
                                                Layers;
                                            return (
                                                <Link
                                                    key={`${dupIndex}-${cat._id}`}
                                                    href={`/explore?category=${encodeURIComponent(
                                                        cat.slug
                                                    )}`}
                                                    tabIndex={dupIndex === 1 ? -1 : 0}
                                                    className={`neo-card neo-card-hover flex h-40 w-[240px] shrink-0 flex-col justify-between p-4 ${palette.bg} ${palette.text}`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-mono-data text-xs font-bold opacity-80">
                                                            0{idx + 1}
                                                        </span>
                                                        <CatIcon className="h-5 w-5 opacity-90" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-base font-bold leading-tight">
                                                            {cat.name}
                                                        </h3>
                                                        <span className="mt-1.5 inline-flex items-center gap-1 font-mono-data text-[11px] font-bold uppercase opacity-85">
                                                            Explore
                                                            <ArrowRight className="h-3 w-3" />
                                                        </span>
                                                    </div>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </CinematicReveal>
            </section>

            {/* 3. Featured Products (6 Approved Products via MongoDB .limit(6)) */}
            <section className="bg-[#f6f4ee] py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CinematicReveal>
                        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <span className="neo-badge bg-[#facc15] text-[#111827]">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    Editor Picks
                                </span>
                                <h2 className="neo-section-heading mt-3">
                                    Featured Digital Products
                                </h2>
                            </div>
                            <Link
                                href="/explore"
                                className="neo-btn neo-btn-outline self-start sm:self-auto"
                            >
                                View All Products
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {isLoading ? (
                            <ProductGridSkeleton count={6} />
                        ) : featured.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {featured.map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <EmptyCatalogState
                                title="Featured products are coming soon"
                                subtitle="Approved digital products from verified PixelMart creators will appear here automatically."
                            />
                        )}
                    </CinematicReveal>
                </div>
            </section>

            {/* 4. Trending Products (Sorted by totalSales) */}
            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CinematicReveal>
                        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <span className="neo-badge bg-[#ff6b6b] text-[#111827]">
                                    <Flame className="h-3.5 w-3.5" />
                                    Top Selling
                                </span>
                                <h2 className="neo-section-heading mt-3">
                                    Trending This Week
                                </h2>
                            </div>
                            <Link
                                href="/explore?sort=best_selling"
                                className="neo-btn neo-btn-outline self-start sm:self-auto"
                            >
                                See Best Sellers
                                <TrendingUp className="h-4 w-4" />
                            </Link>
                        </div>

                        {isLoading ? (
                            <ProductGridSkeleton count={3} />
                        ) : trending.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {trending.slice(0, 6).map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <EmptyCatalogState
                                title="No trending releases yet"
                                subtitle="As buyers purchase approved assets, top-selling products will rank here dynamically."
                            />
                        )}
                    </CinematicReveal>
                </div>
            </section>

            {/* 5. Recently Added Products (Extra Section) */}
            <section className="bg-[#f6f4ee] py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CinematicReveal>
                        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                    Fresh Drops
                                </span>
                                <h2 className="neo-section-heading mt-3">
                                    Recently Added Assets
                                </h2>
                            </div>
                            <Link
                                href="/explore?sort=newest"
                                className="neo-btn neo-btn-outline self-start sm:self-auto"
                            >
                                Explore Newest
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {isLoading ? (
                            <ProductGridSkeleton count={3} />
                        ) : recent.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {recent.slice(0, 3).map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <EmptyCatalogState
                                title="Fresh drops will appear here"
                                subtitle="Newly approved templates, UI kits, and digital packages appear here right after moderation."
                            />
                        )}
                    </CinematicReveal>
                </div>
            </section>

            {/* 6. Featured Creators */}
            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CinematicReveal>
                        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <span className="neo-badge bg-[#a78bfa] text-[#111827]">
                                    Independent Studios
                                </span>
                                <h2 className="neo-section-heading mt-3">
                                    Featured Creators
                                </h2>
                            </div>
                            <Link
                                href="/become-a-seller"
                                className="neo-btn neo-btn-yellow self-start sm:self-auto"
                            >
                                Join as a Creator
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {Array.from({ length: 3 }).map((_, idx) => (
                                    <div
                                        key={idx}
                                        className="neo-card h-36 animate-pulse bg-slate-100"
                                    />
                                ))}
                            </div>
                        ) : creators.length > 0 ? (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {creators.map((creator) => (
                                    <Link
                                        key={creator._id}
                                        href={`/sellers/${creator._id}`}
                                        className="neo-card neo-card-hover flex items-center gap-4 p-5"
                                    >
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] font-display text-lg font-bold text-[#111827]">
                                            {creator.image ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={creator.image}
                                                    alt={creator.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                creator.name.slice(0, 2).toUpperCase()
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <h3 className="truncate text-base font-bold text-[#111827]">
                                                    {creator.storeName || creator.name}
                                                </h3>
                                                {creator.isVerified && (
                                                    <BadgeCheck
                                                        className="h-4 w-4 shrink-0 fill-[#2dd4bf] text-[#111827]"
                                                        aria-label="Verified Creator"
                                                    />
                                                )}
                                            </div>
                                            <p className="truncate text-xs text-slate-600">
                                                {creator.name}
                                            </p>
                                            <div className="mt-2 flex items-center gap-3 font-mono-data text-xs font-bold text-[#111827]">
                                                <span className="rounded bg-[#f6f4ee] px-2 py-0.5 border border-[#111827]/20">
                                                    {creator.publishedProductCount} products
                                                </span>
                                                <span className="text-slate-600">
                                                    {creator.totalSales} sales
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="neo-card bg-[#f6f4ee] p-8 text-center">
                                <p className="text-sm font-semibold text-[#111827]">
                                    Be one of the first featured creators on PixelMart.
                                </p>
                                <p className="mt-1 text-xs text-slate-600">
                                    Approved sellers and their published asset counts appear
                                    here dynamically.
                                </p>
                            </div>
                        )}
                    </CinematicReveal>
                </div>
            </section>

            {/* 7. Why Choose PixelMart (Asymmetric Editorial Bento) + Connected How It Works */}
            <section className="bg-archival-grid py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CinematicReveal>
                        <div className="mb-10 max-w-2xl">
                            <span className="neo-badge bg-white text-[#111827]">
                                Built for Quality
                            </span>
                            <h2 className="neo-section-heading mt-3">
                                Why Teams & Creators Choose PixelMart
                            </h2>
                        </div>

                        {/* Asymmetric 12-Col Editorial Bento Grid */}
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                            {/* Bento 1 (7-col · Deep Obsidian Ink): Backend-Verified Purchases */}
                            <div className="neo-card flex flex-col justify-between bg-[#111827] p-6 text-white sm:p-7 lg:col-span-7">
                                <div>
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-white/20 bg-[#2dd4bf]">
                                            <ShieldCheck className="h-5 w-5 text-[#111827]" />
                                        </div>
                                        <span className="font-mono-data rounded-full border border-[#2dd4bf]/40 bg-[#2dd4bf]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#2dd4bf]">
                                            Zero Client Tampering
                                        </span>
                                    </div>
                                    <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                                        Backend-Verified Purchases
                                    </h3>
                                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                                        Every order total, coupon discount, and Stripe
                                        transaction is validated strictly on our Express
                                        server before unlocking digital asset ownership.
                                    </p>
                                </div>

                                {/* Visual Verification Pipeline */}
                                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/15 pt-4 font-mono-data text-[11px] font-bold">
                                    <span className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-slate-200">
                                        1. Cart Snapshot
                                    </span>
                                    <ArrowRight className="h-3.5 w-3.5 text-[#facc15]" />
                                    <span className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-slate-200">
                                        2. Server Pricing
                                    </span>
                                    <ArrowRight className="h-3.5 w-3.5 text-[#facc15]" />
                                    <span className="rounded-lg border border-[#2dd4bf] bg-[#2dd4bf] px-2.5 py-1 text-[#111827]">
                                        3. Stripe Verified ✓
                                    </span>
                                </div>
                            </div>

                            {/* Bento 2 (5-col · Signature Yellow): Creator-Friendly 90/10 Split */}
                            <div className="neo-card flex flex-col justify-between bg-[#facc15] p-6 text-[#111827] sm:p-7 lg:col-span-5">
                                <div>
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-white">
                                            <Store className="h-5 w-5 text-[#111827]" />
                                        </div>
                                        <span className="font-mono-data rounded-full border-[1.5px] border-[#111827] bg-white px-3 py-1 text-[10px] font-bold uppercase text-[#111827]">
                                            Creator First
                                        </span>
                                    </div>
                                    <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
                                        Creator-Friendly 90/10 Split
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-[#111827]/85">
                                        Independent creators keep 90% of every verified
                                        sale with real-time Recharts earnings analytics
                                        and transparent payout ledgers.
                                    </p>
                                </div>

                                {/* Visual 90/10 Ratio Bar */}
                                <div className="mt-6 border-t border-[#111827]/20 pt-4">
                                    <div className="mb-1.5 flex items-center justify-between font-mono-data text-[11px] font-extrabold text-[#111827]">
                                        <span>90% Creator Payout</span>
                                        <span>10% Platform</span>
                                    </div>
                                    <div className="flex h-3.5 w-full overflow-hidden rounded-full border-[1.5px] border-[#111827] bg-white">
                                        <div className="h-full w-[90%] bg-[#111827]" />
                                        <div className="h-full w-[10%] bg-[#2dd4bf]" />
                                    </div>
                                </div>
                            </div>

                            {/* Bento 3 (5-col · Crisp White + Lavender): Instant Protected Downloads */}
                            <div className="neo-card flex flex-col justify-between bg-white p-6 sm:p-7 lg:col-span-5">
                                <div>
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#a78bfa]">
                                        <Download className="h-5 w-5 text-[#111827]" />
                                    </div>
                                    <h3 className="mt-5 font-display text-xl font-bold text-[#111827]">
                                        Instant Protected Downloads
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                        Access your purchased digital files immediately
                                        from your Buyer Dashboard with ownership-gated
                                        download routes and printable Pay Slips.
                                    </p>
                                </div>

                                <div className="mt-5 flex flex-wrap gap-2 pt-2 font-mono-data text-[10px] font-bold uppercase text-[#111827]">
                                    <span className="rounded-md border border-[#111827] bg-[#f6f4ee] px-2.5 py-1">
                                        Ownership Gated
                                    </span>
                                    <span className="rounded-md border border-[#111827] bg-[#a78bfa]/30 px-2.5 py-1">
                                        Printable Pay Slips
                                    </span>
                                </div>
                            </div>

                            {/* Bento 4 (7-col · Crisp White + Coral/Mint): Curated & Transparent Info */}
                            <div className="neo-card flex flex-col justify-between bg-white p-6 sm:p-7 lg:col-span-7">
                                <div>
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]">
                                            <Layers className="h-5 w-5 text-[#111827]" />
                                        </div>
                                        <span className="font-mono-data rounded-full border border-[#111827]/25 bg-[#f6f4ee] px-3 py-1 text-[10px] font-bold uppercase text-[#111827]">
                                            Admin Moderated
                                        </span>
                                    </div>
                                    <h3 className="mt-5 font-display text-xl font-bold text-[#111827]">
                                        Curated & Transparent Asset Specs
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                        Every submission is reviewed before going live —
                                        complete with exact file formats, package sizes,
                                        version release notes, and verified-buyer reviews.
                                    </p>
                                </div>

                                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 font-mono-data text-[10px] font-bold text-[#111827] sm:gap-2.5 sm:text-[11px]">
                                    <div className="flex items-center justify-center rounded-lg border border-[#111827]/20 bg-[#f6f4ee] px-2 py-2.5 text-center leading-snug">
                                        FIG · ZIP · TSX
                                    </div>
                                    <div className="flex items-center justify-center rounded-lg border border-[#111827]/20 bg-[#f6f4ee] px-2 py-2.5 text-center leading-snug">
                                        Version Notes
                                    </div>
                                    <div className="flex items-center justify-center rounded-lg border border-[#111827]/20 bg-[#2dd4bf]/25 px-2 py-2.5 text-center leading-snug">
                                        Verified Reviews
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Connected Horizontal Stepper: How PixelMart Works */}
                        <div className="mt-14">
                            <div className="mb-6 flex items-center justify-between">
                                <h3 className="font-display text-xl font-bold text-[#111827] sm:text-2xl">
                                    How PixelMart Works
                                </h3>
                                <span className="hidden font-mono-data text-xs font-bold uppercase text-slate-500 sm:inline">
                                    3 Simple Steps →
                                </span>
                            </div>

                            <div className="relative grid grid-cols-1 gap-5 md:grid-cols-3">
                                {/* Desktop Dashed Connector Track */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-[16%] right-[16%] top-11 hidden border-t-2 border-dashed border-[#111827]/35 md:block"
                                />

                                {HOW_IT_WORKS_STEPS.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.step}
                                            className="neo-card relative z-10 flex flex-col bg-white p-6"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <span
                                                    className={`font-mono-data flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-[#111827] text-sm font-extrabold text-[#111827] shadow-[2px_2px_0px_#111827] ${item.badgeBg}`}
                                                >
                                                    {item.step}
                                                </span>
                                                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#111827]/20 bg-[#f6f4ee]">
                                                    <Icon className="h-4 w-4 text-[#4f46e5]" />
                                                </span>
                                            </div>
                                            <h4 className="mt-4 font-display text-lg font-bold text-[#111827]">
                                                {item.title}
                                            </h4>
                                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                                {item.description}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </CinematicReveal>
                </div>
            </section>

            {/* 8. Customer Reviews (Dynamic Verified Reviews) */}
            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CinematicReveal>
                        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                    Verified Buyers Only
                                </span>
                                <h2 className="neo-section-heading mt-3">
                                    What Customers Say
                                </h2>
                            </div>
                            <Link
                                href="/explore"
                                className="neo-btn neo-btn-outline self-start sm:self-auto"
                            >
                                Explore Top Rated
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                                {Array.from({ length: 4 }).map((_, idx) => (
                                    <div
                                        key={idx}
                                        className="neo-card h-48 animate-pulse bg-slate-100"
                                    />
                                ))}
                            </div>
                        ) : reviews.length > 0 ? (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                                {reviews.slice(0, 4).map((review, idx) => (
                                    <motion.article
                                        key={review._id}
                                        initial={{ opacity: 0, y: 18 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{
                                            duration: 0.45,
                                            delay: idx * 0.08,
                                            ease: CINEMATIC_EASE,
                                        }}
                                        className="neo-card flex h-full flex-col justify-between bg-white p-5"
                                    >
                                        <div>
                                            <div className="mb-3 flex items-center justify-between">
                                                <div className="flex items-center gap-0.5">
                                                    {Array.from({ length: 5 }).map(
                                                        (_, i) => (
                                                            <Star
                                                                key={i}
                                                                className={`h-4 w-4 ${
                                                                    i < review.rating
                                                                        ? "fill-[#facc15] text-[#111827]"
                                                                        : "text-slate-300"
                                                                }`}
                                                            />
                                                        )
                                                    )}
                                                </div>
                                                <Quote className="h-4 w-4 text-slate-400" />
                                            </div>

                                            <p className="line-clamp-4 text-sm leading-relaxed text-slate-700">
                                                &ldquo;{review.comment}&rdquo;
                                            </p>
                                        </div>

                                        <div className="mt-4 flex items-center gap-3 border-t border-slate-200 pt-3.5">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[#111827] bg-[#facc15] font-display text-xs font-bold text-[#111827]">
                                                {review.buyerImage ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        src={review.buyerImage}
                                                        alt={review.buyerName}
                                                        loading="lazy"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    review.buyerName
                                                        .charAt(0)
                                                        .toUpperCase()
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-bold text-[#111827]">
                                                    {review.buyerName}
                                                </p>
                                                {review.product?.title && (
                                                    <Link
                                                        href={`/products/${review.productId}`}
                                                        className="mt-0.5 block truncate font-mono-data text-xs font-semibold text-[#4f46e5] hover:underline"
                                                    >
                                                        {review.product.title}
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </motion.article>
                                ))}
                            </div>
                        ) : (
                            <div className="neo-card bg-[#f6f4ee] p-8 text-center">
                                <p className="text-sm font-semibold text-[#111827]">
                                    Verified customer reviews will appear here automatically.
                                </p>
                                <p className="mt-1 text-xs text-slate-600">
                                    Only buyers with confirmed paid orders can publish
                                    reviews on PixelMart.
                                </p>
                            </div>
                        )}
                    </CinematicReveal>
                </div>
            </section>

            {/* 9. Become a Seller CTA Banner (High-Contrast Yellow #FACC15 + #111827 Ink) */}
            <section className="bg-[#f6f4ee] py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <CinematicReveal>
                        <div className="neo-card flex flex-col items-start justify-between gap-7 bg-[#facc15] p-6 sm:p-12 lg:flex-row lg:items-center">
                            <div className="max-w-2xl">
                                <span className="neo-badge bg-white text-[#111827]">
                                    Creator Program
                                </span>
                                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
                                    Turn your digital craft into recurring income.
                                </h2>
                                <p className="mt-3 text-base leading-relaxed text-[#111827]/85">
                                    Publish UI kits, templates, icons, or source code to a
                                    growing community of builders. Keep 90% of every verified
                                    sale with instant analytics.
                                </p>
                            </div>

                            <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                                <Link
                                    href="/become-a-seller"
                                    className="neo-btn neo-btn-dark w-full justify-center whitespace-nowrap px-4 py-3 text-sm sm:w-auto sm:px-6 sm:py-3.5 sm:text-base"
                                >
                                    Apply to Become a Seller
                                    <ArrowRight className="h-4 w-4 shrink-0" />
                                </Link>
                                <Link
                                    href="/explore"
                                    className="neo-btn neo-btn-outline w-full justify-center whitespace-nowrap px-4 py-3 text-sm sm:w-auto sm:px-6 sm:py-3.5 sm:text-base"
                                >
                                    Explore Store
                                </Link>
                            </div>
                        </div>
                    </CinematicReveal>
                </div>
            </section>
        </div>
    );
}
