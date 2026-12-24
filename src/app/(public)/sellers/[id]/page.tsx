"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, Globe, Package } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { ProductCard } from "@/components/shared/ProductCard";
import type { Product } from "@/types/marketplace";

interface PublicSellerResponse {
    success: boolean;
    data: {
        seller: {
            _id: string;
            name: string;
            image?: string | null;
            bio?: string;
            sellerApplication?: {
                storeName?: string;
                description?: string;
                portfolioUrl?: string;
            };
            sellerVerification?: {
                isVerified?: boolean;
            };
        };
        products: Product[];
        publishedProductCount: number;
    };
}

export default function PublicSellerProfilePage() {
    const params = useParams<{ id: string }>();
    const sellerId = params?.id || "";

    const [data, setData] = useState<PublicSellerResponse["data"] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        if (!sellerId) return;
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<PublicSellerResponse>(
                    `/users/sellers/${sellerId}`
                );
                if (active) setData(res.data);
            } catch (err) {
                if (active) {
                    setErrorMsg(
                        err instanceof Error
                            ? err.message
                            : "Seller storefront not found."
                    );
                }
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void load();
        return () => {
            active = false;
        };
    }, [sellerId]);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="neo-card h-44 animate-pulse bg-white" />
            </div>
        );
    }

    if (errorMsg || !data) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-20 text-center">
                <div className="neo-card bg-white p-10">
                    <h1 className="font-display text-2xl font-bold text-[#111827]">
                        Creator Not Found
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">{errorMsg}</p>
                    <Link href="/explore" className="neo-btn neo-btn-primary mt-6">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Explore
                    </Link>
                </div>
            </div>
        );
    }

    const { seller, products, publishedProductCount } = data;
    const isVerified = Boolean(seller.sellerVerification?.isVerified);

    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/explore"
                        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111827] hover:text-[#4f46e5]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Marketplace
                    </Link>

                    <div className="neo-card flex flex-col items-start gap-6 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-[#111827] bg-[#facc15] font-display text-2xl font-bold text-[#111827] shadow-[4px_4px_0px_#111827]">
                            {seller.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={seller.image}
                                    alt={seller.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                seller.name.slice(0, 2).toUpperCase()
                            )}
                        </div>

                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
                                    {seller.sellerApplication?.storeName || seller.name}
                                </h1>
                                {isVerified && (
                                    <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                        <BadgeCheck className="h-3.5 w-3.5" />
                                        Verified Creator
                                    </span>
                                )}
                            </div>
                            <p className="mt-1 text-sm font-medium text-slate-600">
                                Curated by {seller.name}
                            </p>
                            {(seller.sellerApplication?.description || seller.bio) && (
                                <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-700">
                                    {seller.sellerApplication?.description || seller.bio}
                                </p>
                            )}
                            <div className="mt-4 flex flex-wrap items-center gap-4 font-mono-data text-xs font-bold text-[#111827]">
                                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#111827]/20 bg-[#f6f4ee] px-2.5 py-1">
                                    <Package className="h-3.5 w-3.5 text-[#4f46e5]" />
                                    {publishedProductCount} Approved Products
                                </span>
                                {seller.sellerApplication?.portfolioUrl && (
                                    <a
                                        href={seller.sellerApplication.portfolioUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-[#4f46e5] hover:underline"
                                    >
                                        <Globe className="h-3.5 w-3.5" />
                                        Portfolio Website
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                <h2 className="font-display text-2xl font-bold text-[#111827]">
                    Published Digital Assets ({products.length})
                </h2>

                {products.length === 0 ? (
                    <div className="neo-card mt-6 bg-white p-10 text-center text-sm text-slate-600">
                        This creator has no approved products published yet.
                    </div>
                ) : (
                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {products.map((prod) => (
                            <ProductCard key={prod._id} product={prod} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
