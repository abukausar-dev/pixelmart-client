"use client";

import React from "react";
import Link from "next/link";
import { Check, Scale, ShoppingCart, Star } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getEffectivePrice, useStore } from "@/context/StoreContext";
import type { Product } from "@/types/marketplace";
import type { SessionUser } from "@/types/user";

interface ProductCardProps {
    product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
    const { data: session } = useSession();
    const { addToCart, isInCart, toggleCompare, isInCompare } = useStore();
    const user = session?.user as SessionUser | undefined;
    const canShop = !user || user.role === "buyer";

    const inCart = isInCart(product._id);
    const inCompare = isInCompare(product._id);
    const effectivePrice = getEffectivePrice(product);
    const hasDiscount =
        typeof product.discountPrice === "number" &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price;
    const discountPercent = hasDiscount
        ? Math.round(((product.price - effectivePrice) / product.price) * 100)
        : 0;

    return (
        <article className="neo-card neo-card-hover flex h-full flex-col overflow-hidden">
            {/* Equal-Height 16:10 Thumbnail */}
            <Link
                href={`/products/${product._id}`}
                className="group relative block aspect-[16/10] w-full overflow-hidden border-b-[1.5px] border-[#111827] bg-slate-100"
            >
                {product.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={product.thumbnail}
                        alt={product.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#f6f4ee] font-mono-data text-xs font-bold uppercase text-slate-500">
                        Digital Asset Preview
                    </div>
                )}

                {/* Top Badges */}
                <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                    <span className="neo-badge bg-[#f6f4ee] text-[#111827]">
                        {product.categoryName}
                    </span>
                    {hasDiscount && (
                        <span className="neo-badge bg-[#ff6b6b] text-[#111827]">
                            -{discountPercent}%
                        </span>
                    )}
                </div>

                {product.fileType && (
                    <span className="neo-badge absolute bottom-3 right-3 bg-white text-[#111827]">
                        {product.fileType}
                    </span>
                )}
            </Link>

            {/* Card Body */}
            <div className="flex flex-1 flex-col p-4">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="truncate font-medium">
                        by{" "}
                        <span className="font-semibold text-[#111827]">
                            {product.sellerName}
                        </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono-data font-bold text-[#111827]">
                        <Star className="h-3.5 w-3.5 fill-[#facc15] text-[#111827]" />
                        {product.averageRating > 0
                            ? product.averageRating.toFixed(1)
                            : "New"}
                        {product.reviewCount > 0 && (
                            <span className="font-normal text-slate-500">
                                ({product.reviewCount})
                            </span>
                        )}
                    </span>
                </div>

                <Link href={`/products/${product._id}`} className="group">
                    <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#111827] transition-colors group-hover:text-[#4f46e5]">
                        {product.title}
                    </h3>
                </Link>

                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {product.shortDescription}
                </p>

                {/* Equal-Height Footer */}
                <div className="mt-auto pt-4">
                    <div className="flex items-baseline justify-between border-t border-slate-200 pt-3">
                        <div className="flex items-baseline gap-2 font-mono-data">
                            <span className="text-lg font-bold text-[#111827]">
                                ${effectivePrice.toFixed(2)}
                            </span>
                            {hasDiscount && (
                                <span className="text-xs font-medium text-slate-400 line-through">
                                    ${product.price.toFixed(2)}
                                </span>
                            )}
                        </div>
                        <span className="font-mono-data text-[11px] font-semibold uppercase text-slate-500">
                            {product.totalSales || 0} sales
                        </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                        <Link
                            href={`/products/${product._id}`}
                            className="neo-btn neo-btn-primary flex-1 py-2 text-xs"
                        >
                            View Details
                        </Link>

                        {canShop && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => addToCart(product)}
                                    aria-label={inCart ? "Already in cart" : "Add to cart"}
                                    title={inCart ? "In Cart" : "Add to Cart"}
                                    className={`neo-btn px-2.5 py-2 text-xs ${
                                        inCart ? "neo-btn-yellow" : "neo-btn-outline"
                                    }`}
                                >
                                    {inCart ? (
                                        <Check className="h-4 w-4" />
                                    ) : (
                                        <ShoppingCart className="h-4 w-4" />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => toggleCompare(product)}
                                    aria-label={
                                        inCompare ? "Remove from compare" : "Add to compare"
                                    }
                                    title={inCompare ? "In Compare" : "Compare (max 3)"}
                                    className={`neo-btn px-2.5 py-2 text-xs ${
                                        inCompare
                                            ? "bg-[#2dd4bf] text-[#111827]"
                                            : "neo-btn-outline"
                                    }`}
                                >
                                    <Scale className="h-4 w-4" />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
