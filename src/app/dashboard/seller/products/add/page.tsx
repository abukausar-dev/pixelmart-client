"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/DashboardPrimitives";
import { ProductForm } from "@/components/seller/ProductForm";

export default function SellerAddProductPage() {
    const router = useRouter();

    return (
        <div>
            <DashboardHeader
                badge="Creator Studio"
                title="Add New Digital Product"
                subtitle="Publish a UI kit, template, source-code package, icon pack, or guide to PixelMart."
            />

            <div className="neo-card bg-white p-6 sm:p-8">
                <ProductForm
                    onSuccess={() => {
                        router.push("/dashboard/seller/products");
                    }}
                />
            </div>
        </div>
    );
}
