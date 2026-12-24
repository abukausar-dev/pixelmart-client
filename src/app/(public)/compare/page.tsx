"use client";

import React from "react";
import Link from "next/link";
import {
    ArrowRight,
    Check,
    Scale,
    ShoppingCart,
    Star,
    Trash2,
    X,
} from "lucide-react";
import { AuthGuard } from "@/components/guards/RouteGuards";
import { getEffectivePrice, useStore } from "@/context/StoreContext";

function CompareInner() {
    const {
        compareList,
        removeFromCompare,
        clearCompare,
        addToCart,
        isInCart,
    } = useStore();

    const lowestPrice =
        compareList.length > 0
            ? Math.min(...compareList.map((p) => getEffectivePrice(p)))
            : null;
    const highestRating =
        compareList.length > 0
            ? Math.max(...compareList.map((p) => p.averageRating || 0))
            : null;

    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-10 sm:py-12">
                <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div>
                        <span className="neo-badge bg-[#a78bfa] text-[#111827]">
                            <Scale className="h-3.5 w-3.5" />
                            Side-by-Side Comparison (Up to 3)
                        </span>
                        <h1 className="neo-section-heading mt-3">
                            Compare Digital Products
                        </h1>
                        <p className="mt-1.5 text-sm text-slate-700">
                            Evaluate pricing, file formats, ratings, and verified sales
                            side by side before purchasing.
                        </p>
                    </div>
                    {compareList.length > 0 && (
                        <button
                            type="button"
                            onClick={clearCompare}
                            className="neo-btn neo-btn-outline text-xs text-red-600"
                        >
                            <Trash2 className="h-4 w-4" />
                            Clear Comparison
                        </button>
                    )}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                {compareList.length === 0 ? (
                    <div className="neo-card mx-auto max-w-xl bg-white p-12 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#a78bfa]">
                            <Scale className="h-7 w-7 text-[#111827]" />
                        </div>
                        <h2 className="font-display text-2xl font-bold text-[#111827]">
                            No products selected to compare
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Click the Compare scale icon on up to 3 product cards across
                            Home or Explore to inspect them side by side here.
                        </p>
                        <Link href="/explore" className="neo-btn neo-btn-primary mt-6">
                            Explore Products
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="neo-card overflow-hidden bg-white">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] table-fixed text-left text-sm">
                                <thead>
                                    <tr className="border-b-[1.5px] border-[#111827] bg-[#f6f4ee]">
                                        <th className="w-40 p-4 font-mono-data text-xs uppercase text-slate-500">
                                            Specification
                                        </th>
                                        {compareList.map((item) => (
                                            <th key={item._id} className="p-4 align-top">
                                                <div className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeFromCompare(item._id)
                                                        }
                                                        aria-label={`Remove ${item.title}`}
                                                        className="absolute right-2 top-2 z-10 rounded-lg border border-[#111827] bg-white p-1 text-[#111827] hover:bg-[#ff6b6b]"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>
                                                    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border-[1.5px] border-[#111827] bg-slate-100">
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={item.thumbnail}
                                                            alt={item.title}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>
                                                    <Link
                                                        href={`/products/${item._id}`}
                                                        className="mt-3 block font-display text-base font-bold text-[#111827] hover:text-[#4f46e5]"
                                                    >
                                                        {item.title}
                                                    </Link>
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    <tr>
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Price
                                        </td>
                                        {compareList.map((item) => {
                                            const price = getEffectivePrice(item);
                                            const isBestPrice =
                                                compareList.length > 1 &&
                                                price === lowestPrice;
                                            return (
                                                <td key={item._id} className="p-4">
                                                    <div className="flex flex-wrap items-center gap-2 font-mono-data">
                                                        <span className="text-lg font-bold text-[#111827]">
                                                            ${price.toFixed(2)}
                                                        </span>
                                                        {isBestPrice && (
                                                            <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                                                Best Value
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                    <tr>
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Category
                                        </td>
                                        {compareList.map((item) => (
                                            <td key={item._id} className="p-4 font-semibold">
                                                {item.categoryName}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Creator
                                        </td>
                                        {compareList.map((item) => (
                                            <td key={item._id} className="p-4 text-slate-700">
                                                {item.sellerName}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Rating
                                        </td>
                                        {compareList.map((item) => {
                                            const isTopRated =
                                                compareList.length > 1 &&
                                                highestRating !== null &&
                                                highestRating > 0 &&
                                                item.averageRating === highestRating;
                                            return (
                                                <td key={item._id} className="p-4">
                                                    <div className="flex flex-wrap items-center gap-2 font-mono-data font-bold">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Star className="h-4 w-4 fill-[#facc15] text-[#111827]" />
                                                            {item.averageRating > 0
                                                                ? item.averageRating.toFixed(1)
                                                                : "New"}
                                                            <span className="font-normal text-slate-500">
                                                                ({item.reviewCount})
                                                            </span>
                                                        </span>
                                                        {isTopRated && (
                                                            <span className="neo-badge bg-[#facc15] text-[#111827]">
                                                                Top Rated
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                    <tr>
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Verified Sales
                                        </td>
                                        {compareList.map((item) => (
                                            <td
                                                key={item._id}
                                                className="p-4 font-mono-data font-semibold"
                                            >
                                                {item.totalSales} sales
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Format & Size
                                        </td>
                                        {compareList.map((item) => (
                                            <td
                                                key={item._id}
                                                className="p-4 font-mono-data text-xs font-bold"
                                            >
                                                {item.fileType} · {item.fileSize}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Overview
                                        </td>
                                        {compareList.map((item) => (
                                            <td
                                                key={item._id}
                                                className="p-4 text-xs leading-relaxed text-slate-600"
                                            >
                                                {item.shortDescription}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="bg-[#f6f4ee]">
                                        <td className="p-4 font-mono-data text-xs font-bold uppercase text-slate-500">
                                            Actions
                                        </td>
                                        {compareList.map((item) => {
                                            const inCart = isInCart(item._id);
                                            return (
                                                <td key={item._id} className="p-4">
                                                    <div className="flex flex-wrap gap-2">
                                                        <Link
                                                            href={`/products/${item._id}`}
                                                            className="neo-btn neo-btn-primary py-2 text-xs"
                                                        >
                                                            View Details
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                addToCart({
                                                                    ...item,
                                                                    sellerId: "",
                                                                })
                                                            }
                                                            className={`neo-btn py-2 text-xs ${
                                                                inCart
                                                                    ? "neo-btn-yellow"
                                                                    : "neo-btn-outline"
                                                            }`}
                                                        >
                                                            {inCart ? (
                                                                <>
                                                                    <Check className="h-3.5 w-3.5" />
                                                                    In Cart
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <ShoppingCart className="h-3.5 w-3.5" />
                                                                    Add to Cart
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

export default function ComparePage() {
    return (
        <AuthGuard>
            <CompareInner />
        </AuthGuard>
    );
}
