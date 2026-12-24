"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
    ChevronLeft,
    ChevronRight,
    Filter,
    PackageSearch,
    RotateCcw,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { SearchBar } from "@/components/shared/SearchBar";
import { ProductCard } from "@/components/shared/ProductCard";
import { AiRecommenderWidget } from "@/components/shared/AiRecommenderWidget";
import type { Category, PaginationMeta, Product } from "@/types/marketplace";

interface ProductsResponse {
    success: boolean;
    data: Product[];
    meta: PaginationMeta;
}

interface CategoriesResponse {
    success: boolean;
    data: Category[];
}

const FILE_TYPES = ["all", "ZIP", "FIG", "PDF", "TSX", "SVG", "PSD"];
const RATING_OPTIONS = [
    { label: "Any Rating", value: "all" },
    { label: "4.5★ & up", value: "4.5" },
    { label: "4.0★ & up", value: "4" },
    { label: "3.0★ & up", value: "3" },
];
const SORT_OPTIONS = [
    { label: "Newest First", value: "newest" },
    { label: "Best Selling", value: "best_selling" },
    { label: "Price: Low to High", value: "price_asc" },
    { label: "Price: High to Low", value: "price_desc" },
];

export function ExploreClient() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // URL is the single source of truth (reload-safe)
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "all";
    const minPrice = searchParams.get("minPrice") || "";
    const maxPrice = searchParams.get("maxPrice") || "";
    const rating = searchParams.get("rating") || "all";
    const fileType = searchParams.get("fileType") || "all";
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

    const [categories, setCategories] = useState<Category[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [meta, setMeta] = useState<PaginationMeta>({
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
        pageSize: 9,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // Local uncontrolled price form state synced via key on reset
    const [minPriceInput, setMinPriceInput] = useState(minPrice);
    const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);

    const updateParams = useCallback(
        (updates: Record<string, string | null>, resetPage = true) => {
            const next = new URLSearchParams(searchParams.toString());

            Object.entries(updates).forEach(([key, value]) => {
                if (!value || value === "all" || value.trim() === "") {
                    next.delete(key);
                } else {
                    next.set(key, value.trim());
                }
            });

            if (resetPage && !("page" in updates)) {
                next.delete("page");
            }

            const queryString = next.toString();
            router.push(queryString ? `${pathname}?${queryString}` : pathname, {
                scroll: false,
            });
        },
        [pathname, router, searchParams]
    );

    const handleResetAll = () => {
        setMinPriceInput("");
        setMaxPriceInput("");
        router.push(pathname, { scroll: false });
    };

    const handleApplyPrice = (e: React.FormEvent) => {
        e.preventDefault();
        updateParams({
            minPrice: minPriceInput || null,
            maxPrice: maxPriceInput || null,
        });
    };

    // Fetch active categories once
    useEffect(() => {
        let active = true;
        const loadCategories = async () => {
            try {
                const res = await apiClient<CategoriesResponse>("/categories");
                if (active) setCategories(res.data || []);
            } catch {
                // Non-blocking
            }
        };
        void loadCategories();
        return () => {
            active = false;
        };
    }, []);

    // Fetch products whenever URL query params change
    useEffect(() => {
        let active = true;

        const fetchProducts = async () => {
            setIsLoading(true);
            setErrorMsg(null);
            try {
                const params = new URLSearchParams();
                if (q) params.set("q", q);
                if (category && category !== "all") params.set("category", category);
                if (minPrice) params.set("minPrice", minPrice);
                if (maxPrice) params.set("maxPrice", maxPrice);
                if (rating && rating !== "all") params.set("rating", rating);
                if (fileType && fileType !== "all") params.set("fileType", fileType);
                if (sort) params.set("sort", sort);
                params.set("page", String(page));
                params.set("limit", "9");

                const res = await apiClient<ProductsResponse>(
                    `/products?${params.toString()}`
                );

                if (!active) return;
                setProducts(res.data || []);
                if (res.meta) {
                    setMeta(res.meta);
                }
            } catch (err) {
                if (!active) return;
                setErrorMsg(
                    err instanceof Error
                        ? err.message
                        : "Unable to load products right now."
                );
            } finally {
                if (active) setIsLoading(false);
            }
        };

        void fetchProducts();

        return () => {
            active = false;
        };
    }, [q, category, minPrice, maxPrice, rating, fileType, sort, page]);

    const activeFilterChips = useMemo(() => {
        const chips: { key: string; label: string }[] = [];
        if (q) chips.push({ key: "q", label: `Search: "${q}"` });
        if (category !== "all") {
            const matched = categories.find(
                (c) => c.slug === category || c._id === category
            );
            chips.push({
                key: "category",
                label: `Category: ${matched?.name || category}`,
            });
        }
        if (minPrice) chips.push({ key: "minPrice", label: `Min: $${minPrice}` });
        if (maxPrice) chips.push({ key: "maxPrice", label: `Max: $${maxPrice}` });
        if (rating !== "all") chips.push({ key: "rating", label: `Rating: ${rating}★+` });
        if (fileType !== "all") {
            chips.push({ key: "fileType", label: `Format: ${fileType}` });
        }
        return chips;
    }, [q, category, categories, minPrice, maxPrice, rating, fileType]);

    const filterSidebarContent = (
        <div className="space-y-6">
            {/* Category Filter */}
            <div>
                <h3 className="font-mono-data mb-2.5 text-xs font-bold uppercase tracking-wider text-[#111827]">
                    Category
                </h3>
                <div className="flex flex-col gap-1.5">
                    <button
                        type="button"
                        onClick={() => updateParams({ category: null })}
                        className={`rounded-lg border-[1.5px] px-3 py-2 text-left text-sm font-semibold transition-colors ${
                            category === "all"
                                ? "border-[#111827] bg-[#facc15] text-[#111827]"
                                : "border-transparent bg-[#f6f4ee] text-slate-700 hover:border-[#111827] hover:bg-white"
                        }`}
                    >
                        All Categories
                    </button>
                    {categories.map((cat) => {
                        const active = category === cat.slug || category === cat._id;
                        return (
                            <button
                                key={cat._id}
                                type="button"
                                onClick={() => updateParams({ category: cat.slug })}
                                className={`rounded-lg border-[1.5px] px-3 py-2 text-left text-sm font-semibold transition-colors ${
                                    active
                                        ? "border-[#111827] bg-[#facc15] text-[#111827]"
                                        : "border-transparent bg-[#f6f4ee] text-slate-700 hover:border-[#111827] hover:bg-white"
                                }`}
                            >
                                {cat.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Price Range Filter */}
            <form onSubmit={handleApplyPrice} className="border-t border-slate-200 pt-5">
                <h3 className="font-mono-data mb-2.5 text-xs font-bold uppercase tracking-wider text-[#111827]">
                    Price Range ($)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                    <input
                        type="number"
                        min={0}
                        step="1"
                        placeholder="Min"
                        value={minPriceInput}
                        onChange={(e) => setMinPriceInput(e.target.value)}
                        aria-label="Minimum price"
                        className="neo-input h-10 text-sm"
                    />
                    <input
                        type="number"
                        min={0}
                        step="1"
                        placeholder="Max"
                        value={maxPriceInput}
                        onChange={(e) => setMaxPriceInput(e.target.value)}
                        aria-label="Maximum price"
                        className="neo-input h-10 text-sm"
                    />
                </div>
                <button
                    type="submit"
                    className="neo-btn neo-btn-outline mt-2.5 w-full py-2 text-xs"
                >
                    Apply Price Filter
                </button>
            </form>

            {/* Rating Filter */}
            <div className="border-t border-slate-200 pt-5">
                <h3 className="font-mono-data mb-2.5 text-xs font-bold uppercase tracking-wider text-[#111827]">
                    Minimum Rating
                </h3>
                <div className="grid grid-cols-2 gap-2">
                    {RATING_OPTIONS.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => updateParams({ rating: opt.value })}
                            className={`rounded-lg border-[1.5px] px-2.5 py-2 text-xs font-semibold transition-colors ${
                                rating === opt.value
                                    ? "border-[#111827] bg-[#2dd4bf] text-[#111827]"
                                    : "border-[#111827]/25 bg-white text-slate-700 hover:border-[#111827]"
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* File Format Filter */}
            <div className="border-t border-slate-200 pt-5">
                <h3 className="font-mono-data mb-2.5 text-xs font-bold uppercase tracking-wider text-[#111827]">
                    File Format
                </h3>
                <div className="flex flex-wrap gap-1.5">
                    {FILE_TYPES.map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => updateParams({ fileType: type })}
                            className={`font-mono-data rounded-md border-[1.5px] px-2.5 py-1 text-xs font-bold uppercase transition-colors ${
                                fileType === type
                                    ? "border-[#111827] bg-[#a78bfa] text-[#111827]"
                                    : "border-[#111827]/25 bg-white text-slate-700 hover:border-[#111827]"
                            }`}
                        >
                            {type === "all" ? "All" : type}
                        </button>
                    ))}
                </div>
            </div>

            {activeFilterChips.length > 0 && (
                <button
                    type="button"
                    onClick={handleResetAll}
                    className="neo-btn neo-btn-dark w-full py-2.5 text-xs"
                >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset All Filters
                </button>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-[#f6f4ee]">
            {/* Top Explore Header */}
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-10 sm:py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <span className="neo-badge bg-[#facc15] text-[#111827]">
                        Marketplace Catalog
                    </span>
                    <h1 className="neo-section-heading mt-3">
                        Explore Digital Products
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-700 sm:text-base">
                        Search, filter, and sort verified digital assets. Every filter
                        syncs directly to the URL so you can share or reload anytime.
                    </p>

                    <div className="mt-6 max-w-2xl">
                        <SearchBar
                            key={q}
                            initialValue={q}
                            redirectOnSubmit={false}
                            onSearch={(nextQuery) => updateParams({ q: nextQuery })}
                            placeholder="Search by product name, tag, or software..."
                            size="lg"
                        />
                    </div>
                </div>
            </section>

            {/* Main Content: Sidebar + Equal-Height Product Grid */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                <div className="mb-8">
                    <AiRecommenderWidget compact />
                </div>

                {/* Mobile Filter Trigger + Sort Toolbar */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileFiltersOpen((prev) => !prev)}
                            className="neo-btn neo-btn-outline py-2 lg:hidden"
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                            Filters
                            {activeFilterChips.length > 0 && (
                                <span className="font-mono-data rounded-full bg-[#facc15] px-1.5 py-0.5 text-[10px] font-bold text-[#111827]">
                                    {activeFilterChips.length}
                                </span>
                            )}
                        </button>

                        <p className="font-mono-data text-xs font-bold uppercase text-slate-700">
                            {isLoading
                                ? "Loading catalog..."
                                : `Showing ${products.length} of ${meta.totalCount} products`}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <label
                            htmlFor="explore-sort"
                            className="font-mono-data text-xs font-bold uppercase text-[#111827]"
                        >
                            Sort:
                        </label>
                        <select
                            id="explore-sort"
                            value={sort}
                            onChange={(e) => updateParams({ sort: e.target.value })}
                            className="neo-input h-10 w-auto min-w-[175px] bg-white py-1.5 text-sm font-semibold"
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Active Filter Pills */}
                {activeFilterChips.length > 0 && (
                    <div className="mb-6 flex flex-wrap items-center gap-2">
                        {activeFilterChips.map((chip) => (
                            <button
                                key={chip.key}
                                type="button"
                                onClick={() => {
                                    if (chip.key === "minPrice") setMinPriceInput("");
                                    if (chip.key === "maxPrice") setMaxPriceInput("");
                                    updateParams({ [chip.key]: null });
                                }}
                                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111827] bg-white px-3 py-1 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#ff6b6b]"
                            >
                                <span>{chip.label}</span>
                                <X className="h-3.5 w-3.5" />
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={handleResetAll}
                            className="font-mono-data ml-1 text-xs font-bold uppercase text-[#4f46e5] underline underline-offset-4"
                        >
                            Clear all
                        </button>
                    </div>
                )}

                {/* Mobile Collapsible Filter Panel */}
                {mobileFiltersOpen && (
                    <div className="neo-card mb-6 bg-white p-5 lg:hidden">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <span className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111827]">
                                <Filter className="h-4 w-4" />
                                Filter Products
                            </span>
                            <button
                                type="button"
                                onClick={() => setMobileFiltersOpen(false)}
                                className="rounded-md p-1 text-slate-600 hover:bg-slate-100"
                                aria-label="Close filters"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        {filterSidebarContent}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Desktop Sticky Sidebar */}
                    <aside className="hidden lg:col-span-3 lg:block">
                        <div className="neo-card sticky top-24 bg-white p-5">
                            <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3">
                                <Filter className="h-4 w-4 text-[#4f46e5]" />
                                <h2 className="font-display text-base font-bold text-[#111827]">
                                    Filters
                                </h2>
                            </div>
                            {filterSidebarContent}
                        </div>
                    </aside>

                    {/* Products Grid + Backend Pagination */}
                    <div className="lg:col-span-9">
                        {errorMsg ? (
                            <div className="neo-card bg-white p-10 text-center">
                                <p className="text-base font-bold text-[#111827]">
                                    Failed to load products
                                </p>
                                <p className="mt-1 text-sm text-slate-600">{errorMsg}</p>
                                <button
                                    type="button"
                                    onClick={() => router.refresh()}
                                    className="neo-btn neo-btn-primary mt-4"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : isLoading ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {Array.from({ length: 6 }).map((_, idx) => (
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
                        ) : products.length === 0 ? (
                            <div className="neo-card flex flex-col items-center justify-center bg-white px-6 py-16 text-center">
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#facc15]">
                                    <PackageSearch className="h-7 w-7 text-[#111827]" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-[#111827]">
                                    No matching digital products found
                                </h2>
                                <p className="mt-2 max-w-md text-sm text-slate-600">
                                    Try adjusting your search keywords, price range, or
                                    category filters to discover more assets.
                                </p>
                                {activeFilterChips.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleResetAll}
                                        className="neo-btn neo-btn-primary mt-5"
                                    >
                                        <RotateCcw className="h-4 w-4" />
                                        Reset All Filters
                                    </button>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                    {products.map((product) => (
                                        <ProductCard key={product._id} product={product} />
                                    ))}
                                </div>

                                {/* Backend Pagination Bar */}
                                {meta.totalPages > 1 && (
                                    <nav
                                        aria-label="Pagination"
                                        className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-[1.5px] border-[#111827] pt-6"
                                    >
                                        <p className="font-mono-data text-xs font-bold uppercase text-slate-700">
                                            Page {meta.currentPage} of {meta.totalPages} (
                                            {meta.totalCount} total)
                                        </p>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={meta.currentPage <= 1}
                                                onClick={() =>
                                                    updateParams(
                                                        {
                                                            page: String(
                                                                meta.currentPage - 1
                                                            ),
                                                        },
                                                        false
                                                    )
                                                }
                                                className="neo-btn neo-btn-outline px-3 py-2 text-xs"
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                                Prev
                                            </button>

                                            {Array.from(
                                                { length: meta.totalPages },
                                                (_, i) => i + 1
                                            )
                                                .filter(
                                                    (p) =>
                                                        p === 1 ||
                                                        p === meta.totalPages ||
                                                        Math.abs(p - meta.currentPage) <=
                                                            1
                                                )
                                                .map((pageNum) => (
                                                    <button
                                                        key={pageNum}
                                                        type="button"
                                                        onClick={() =>
                                                            updateParams(
                                                                { page: String(pageNum) },
                                                                false
                                                            )
                                                        }
                                                        className={`neo-btn font-mono-data min-w-[2.25rem] px-3 py-2 text-xs ${
                                                            pageNum === meta.currentPage
                                                                ? "neo-btn-yellow"
                                                                : "neo-btn-outline"
                                                        }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                ))}

                                            <button
                                                type="button"
                                                disabled={
                                                    meta.currentPage >= meta.totalPages
                                                }
                                                onClick={() =>
                                                    updateParams(
                                                        {
                                                            page: String(
                                                                meta.currentPage + 1
                                                            ),
                                                        },
                                                        false
                                                    )
                                                }
                                                className="neo-btn neo-btn-outline px-3 py-2 text-xs"
                                            >
                                                Next
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </nav>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
