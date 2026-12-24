"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    ArrowRight,
    Bot,
    Check,
    Loader2,
    ShoppingCart,
    Sparkles,
    Star,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { getEffectivePrice, useStore } from "@/context/StoreContext";
import type { Product } from "@/types/marketplace";

interface AiRecommendationEntry {
    product: Product;
    reason: string;
}

interface AiRecommendResponse {
    success: boolean;
    source: "ai" | "smart-fallback" | "catalog-empty";
    summary: string;
    data: AiRecommendationEntry[];
}

const SAMPLE_PROMPTS = [
    "Next.js SaaS starter kit under $100",
    "Figma UI kit for a fintech dashboard",
    "Investor pitch deck and editorial icons",
    "TypeScript backend architecture guide",
];

export function AiRecommenderWidget({ compact = false }: { compact?: boolean }) {
    const { addToCart, isInCart } = useStore();

    const [query, setQuery] = useState("");
    const [budget, setBudget] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<AiRecommendResponse | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const runRecommendation = async (promptText: string, budgetVal?: string) => {
        const trimmed = promptText.trim();
        if (trimmed.length < 2) {
            toast.error("Describe what you are building (min 2 characters).");
            return;
        }

        setLoading(true);
        setErrorMsg(null);
        try {
            const res = await apiClient<AiRecommendResponse>("/ai/recommendations", {
                method: "POST",
                body: {
                    query: trimmed,
                    ...(budgetVal && Number(budgetVal) > 0
                        ? { budget: Number(budgetVal) }
                        : {}),
                },
            });
            setResult(res);
        } catch (err) {
            const msg =
                err instanceof ApiClientError
                    ? err.message
                    : "AI recommender is temporarily unavailable. Please try again.";
            setErrorMsg(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void runRecommendation(query, budget);
    };

    return (
        <div
            className={`neo-card bg-white ${
                compact ? "p-5 sm:p-6" : "p-6 sm:p-8"
            }`}
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span className="neo-badge bg-[#a78bfa] text-[#111827]">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Asset Concierge
                    </span>
                    <h2
                        className={`mt-2 font-display font-bold text-[#111827] ${
                            compact ? "text-xl" : "text-2xl sm:text-3xl"
                        }`}
                    >
                        Not sure what to pick? Ask PixelMart AI
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Describe your project or stack and get instant recommendations
                        grounded in our live approved catalog.
                    </p>
                </div>
                <div className="hidden h-12 w-12 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#facc15] sm:flex">
                    <Bot className="h-6 w-6 text-[#111827]" />
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
                className="mt-5 flex flex-col gap-3 sm:flex-row"
            >
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. I need a Next.js SaaS template and Figma UI kit under $100..."
                    className="neo-input h-12 flex-1"
                />
                <input
                    type="number"
                    min={1}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="Max $"
                    aria-label="Optional max budget in USD"
                    className="neo-input h-12 sm:w-28"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="neo-btn neo-btn-primary h-12 shrink-0 px-6"
                >
                    {loading ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Thinking...
                        </>
                    ) : (
                        <>
                            <Sparkles className="h-4 w-4" />
                            Recommend
                        </>
                    )}
                </button>
            </form>

            {/* Quick Prompt Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono-data font-bold uppercase text-slate-500">
                    Try:
                </span>
                {SAMPLE_PROMPTS.map((sample) => (
                    <button
                        key={sample}
                        type="button"
                        disabled={loading}
                        onClick={() => {
                            setQuery(sample);
                            void runRecommendation(sample, budget);
                        }}
                        className="rounded-lg border border-[#111827]/25 bg-[#f6f4ee] px-2.5 py-1 font-medium text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#facc15]"
                    >
                        {sample}
                    </button>
                ))}
            </div>

            {/* Loading State */}
            {loading && (
                <div className="mt-6 flex items-center justify-center gap-3 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] py-8 text-sm font-semibold text-[#111827]">
                    <Loader2 className="h-5 w-5 animate-spin text-[#4f46e5]" />
                    Analyzing live PixelMart catalog for the best matches...
                </div>
            )}

            {/* Graceful Error State */}
            {!loading && errorMsg && (
                <div className="mt-6 rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]/20 p-4 text-sm font-medium text-[#111827]">
                    {errorMsg}
                </div>
            )}

            {/* AI Results */}
            {!loading && result && result.data.length > 0 && (
                <div className="mt-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-3 text-sm">
                        <p className="font-semibold text-[#111827]">{result.summary}</p>
                        <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                            {result.source === "ai"
                                ? "Powered by Gemini AI"
                                : "Smart Catalog Match"}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {result.data.map(({ product, reason }) => {
                            const price = getEffectivePrice(product);
                            const inCart = isInCart(product._id);
                            return (
                                <article
                                    key={product._id}
                                    className="flex h-full flex-col rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-4"
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="font-mono-data font-bold uppercase text-[#4f46e5]">
                                            {product.categoryName}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono-data font-bold text-[#111827]">
                                            <Star className="h-3.5 w-3.5 fill-[#facc15] text-[#111827]" />
                                            {product.averageRating > 0
                                                ? product.averageRating.toFixed(1)
                                                : "New"}
                                        </span>
                                    </div>

                                    <Link
                                        href={`/products/${product._id}`}
                                        className="mt-1.5 font-display text-base font-bold text-[#111827] hover:text-[#4f46e5]"
                                    >
                                        {product.title}
                                    </Link>

                                    <p className="mt-2 rounded-lg border border-[#111827]/15 bg-white p-2.5 text-xs leading-relaxed text-slate-700">
                                        <span className="font-bold text-[#111827]">
                                            Why it fits:{" "}
                                        </span>
                                        {reason}
                                    </p>

                                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                                        <span className="font-mono-data text-lg font-bold text-[#111827]">
                                            ${price.toFixed(2)}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => addToCart(product)}
                                                aria-label="Add to cart"
                                                className={`neo-btn px-2.5 py-1.5 text-xs ${
                                                    inCart
                                                        ? "neo-btn-yellow"
                                                        : "neo-btn-outline"
                                                }`}
                                            >
                                                {inCart ? (
                                                    <Check className="h-3.5 w-3.5" />
                                                ) : (
                                                    <ShoppingCart className="h-3.5 w-3.5" />
                                                )}
                                            </button>
                                            <Link
                                                href={`/products/${product._id}`}
                                                className="neo-btn neo-btn-primary px-3 py-1.5 text-xs"
                                            >
                                                View
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
