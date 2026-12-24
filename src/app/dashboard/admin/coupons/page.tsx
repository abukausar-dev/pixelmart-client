"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Tag, Trash2 } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { DashboardHeader } from "@/components/dashboard/DashboardPrimitives";

interface EmbeddedCoupon {
    code: string;
    discountType: "percent" | "fixed";
    discountValue: number;
    minSpend?: number;
    maxUses?: number;
    usedCount?: number;
    expiresAt?: string;
    isActive?: boolean;
}

interface CategoryWithCoupons {
    _id: string;
    name: string;
    slug: string;
    coupons?: EmbeddedCoupon[];
}

export default function AdminCouponsPage() {
    const [categories, setCategories] = useState<CategoryWithCoupons[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // New coupon form
    const [categoryId, setCategoryId] = useState("");
    const [code, setCode] = useState("");
    const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
    const [discountValue, setDiscountValue] = useState("15");
    const [minSpend, setMinSpend] = useState("20");
    const [maxUses, setMaxUses] = useState("200");
    const [submitting, setSubmitting] = useState(false);

    const refreshCategories = useCallback(async () => {
        try {
            const res = await apiClient<{
                success: boolean;
                data: CategoryWithCoupons[];
            }>("/categories");
            const list = res.data || [];
            setCategories(list);
            if (!categoryId && list[0]?._id) {
                setCategoryId(list[0]._id);
            }
        } catch {
            // Handled gracefully
        } finally {
            setIsLoading(false);
        }
    }, [categoryId]);

    useEffect(() => {
        let active = true;
        const init = async () => {
            try {
                const res = await apiClient<{
                    success: boolean;
                    data: CategoryWithCoupons[];
                }>("/categories");
                if (!active) return;
                const list = res.data || [];
                setCategories(list);
                if (list[0]?._id) setCategoryId(list[0]._id);
            } catch {
                // Handled gracefully
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void init();
        return () => {
            active = false;
        };
    }, []);

    const handleCreateCoupon = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!categoryId || code.trim().length < 3) {
            toast.error("Select a category and enter a coupon code (min 3 chars).");
            return;
        }
        setSubmitting(true);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/categories/${categoryId}/coupons`,
                {
                    method: "POST",
                    body: {
                        code: code.trim().toUpperCase(),
                        discountType,
                        discountValue: Number(discountValue),
                        minSpend: Number(minSpend) || 0,
                        maxUses: Number(maxUses) || 100,
                    },
                    requireAuth: true,
                }
            );
            toast.success(res.message || "Coupon created!");
            setCode("");
            await refreshCategories();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to create coupon."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCoupon = async (catId: string, couponCode: string) => {
        try {
            await apiClient(`/categories/${catId}/coupons/${couponCode}`, {
                method: "DELETE",
                requireAuth: true,
            });
            toast.info(`Removed coupon ${couponCode}.`);
            await refreshCategories();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to remove coupon."
            );
        }
    };

    return (
        <div>
            <DashboardHeader
                badge="Discounts & Promotions"
                title="Category Coupon Management"
                subtitle="Create and manage category-scoped discount coupons validated strictly on the Express checkout backend."
            />

            {/* Create Coupon Form */}
            <form
                onSubmit={handleCreateCoupon}
                className="neo-card mb-8 bg-white p-6"
            >
                <h2 className="mb-4 inline-flex items-center gap-2 font-display text-lg font-bold text-[#111827]">
                    <Plus className="h-4 w-4 text-[#4f46e5]" />
                    Create New Category Coupon
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                            Category *
                        </label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="neo-input h-10"
                        >
                            {categories.map((cat) => (
                                <option key={cat._id} value={cat._id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                            Coupon Code *
                        </label>
                        <input
                            type="text"
                            required
                            minLength={3}
                            maxLength={24}
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                            placeholder="e.g. LAUNCH25"
                            className="neo-input h-10 font-mono-data uppercase"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                            Discount Type
                        </label>
                        <select
                            value={discountType}
                            onChange={(e) =>
                                setDiscountType(e.target.value as "percent" | "fixed")
                            }
                            className="neo-input h-10"
                        >
                            <option value="percent">Percentage (%)</option>
                            <option value="fixed">Fixed Amount ($)</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                            Discount Value *
                        </label>
                        <input
                            type="number"
                            min={1}
                            required
                            value={discountValue}
                            onChange={(e) => setDiscountValue(e.target.value)}
                            className="neo-input h-10"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                            Min Spend ($)
                        </label>
                        <input
                            type="number"
                            min={0}
                            value={minSpend}
                            onChange={(e) => setMinSpend(e.target.value)}
                            className="neo-input h-10"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                            Max Uses
                        </label>
                        <input
                            type="number"
                            min={1}
                            value={maxUses}
                            onChange={(e) => setMaxUses(e.target.value)}
                            className="neo-input h-10"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="neo-btn neo-btn-primary mt-5 px-6 py-2.5 text-xs"
                >
                    <Tag className="h-4 w-4" />
                    {submitting ? "Creating..." : "Add Coupon"}
                </button>
            </form>

            {/* Existing Coupons by Category */}
            {isLoading ? (
                <div className="neo-card h-48 animate-pulse bg-white" />
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {categories.map((cat) => (
                        <section key={cat._id} className="neo-card bg-white p-5">
                            <h3 className="font-display text-base font-bold text-[#111827]">
                                {cat.name}
                            </h3>
                            {!cat.coupons || cat.coupons.length === 0 ? (
                                <p className="mt-2 text-xs text-slate-500">
                                    No active coupons for this category.
                                </p>
                            ) : (
                                <div className="mt-3 space-y-2.5">
                                    {cat.coupons.map((c) => (
                                        <div
                                            key={c.code}
                                            className="flex items-center justify-between gap-2 rounded-xl border border-[#111827]/25 bg-[#f6f4ee] px-3.5 py-2.5 text-xs"
                                        >
                                            <div>
                                                <span className="neo-badge bg-[#facc15] text-[#111827]">
                                                    {c.code}
                                                </span>
                                                <p className="mt-1 font-mono-data text-[11px] text-slate-600">
                                                    {c.discountType === "percent"
                                                        ? `${c.discountValue}% off`
                                                        : `$${c.discountValue} off`}{" "}
                                                    · Min ${c.minSpend || 0} · Used{" "}
                                                    {c.usedCount || 0}/{c.maxUses || "∞"}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteCoupon(cat._id, c.code)
                                                }
                                                aria-label={`Remove ${c.code}`}
                                                className="neo-btn neo-btn-outline p-2 text-red-600"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}
