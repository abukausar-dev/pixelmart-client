import React, { Suspense } from "react";
import { ProductDetailsClient } from "@/components/product/ProductDetailsClient";

function ProductDetailsFallback() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-6 h-8 w-40 animate-pulse rounded-lg bg-slate-200" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="neo-card h-[440px] animate-pulse bg-white lg:col-span-7" />
                <div className="neo-card h-[440px] animate-pulse bg-white lg:col-span-5" />
            </div>
        </div>
    );
}

export default function ProductDetailsPage() {
    return (
        <Suspense fallback={<ProductDetailsFallback />}>
            <ProductDetailsClient />
        </Suspense>
    );
}
