"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    ArrowLeft,
    BadgeCheck,
    Calendar,
    Check,
    FileCode2,
    HardDrive,
    Heart,
    History,
    Pencil,
    Scale,
    ShieldCheck,
    ShoppingCart,
    Star,
    Tag,
    Trash2,
    Zap,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { getEffectivePrice, useStore } from "@/context/StoreContext";
import type { Product, ReviewItem } from "@/types/marketplace";
import type { SessionUser } from "@/types/user";

interface SellerSummary {
    _id: string;
    name: string;
    image?: string | null;
    bio?: string;
    sellerVerification?: {
        isVerified?: boolean;
        badgeStatus?: string;
    };
    sellerApplication?: {
        storeName?: string;
        storeSlug?: string;
    };
}

interface ProductDetailsResponse {
    success: boolean;
    data: {
        product: Product;
        seller: SellerSummary | null;
        reviews: ReviewItem[];
    };
}

interface WishlistResponse {
    success: boolean;
    wishlistIds?: string[];
    data?: string[] | Product[];
}

export function ProductDetailsClient() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const productId = params?.id || "";

    const { data: session } = useSession();
    const user = session?.user as SessionUser | undefined;
    const { addToCart, isInCart, toggleCompare, isInCompare } = useStore();

    const [product, setProduct] = useState<Product | null>(null);
    const [seller, setSeller] = useState<SellerSummary | null>(null);
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [activeImage, setActiveImage] = useState<string>("");
    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Wishlist state (Opt 1)
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [wishlistBusy, setWishlistBusy] = useState(false);

    // Review form state (Create / Edit)
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

    const refreshProductDetails = useCallback(async () => {
        if (!productId) return;
        try {
            const res = await apiClient<ProductDetailsResponse>(
                `/products/${productId}`
            );
            const loadedProduct = res.data.product;
            setProduct(loadedProduct);
            setSeller(res.data.seller);
            setReviews(res.data.reviews || []);
            setActiveImage((prev) => prev || loadedProduct.thumbnail || "");
            setErrorMsg(null);
        } catch (err) {
            setErrorMsg(
                err instanceof Error
                    ? err.message
                    : "Unable to load this digital product."
            );
        } finally {
            setIsLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        if (!productId) return;
        let active = true;

        const initLoad = async () => {
            try {
                const res = await apiClient<ProductDetailsResponse>(
                    `/products/${productId}`
                );
                if (!active) return;
                const loadedProduct = res.data.product;
                setProduct(loadedProduct);
                setSeller(res.data.seller);
                setReviews(res.data.reviews || []);
                setActiveImage(loadedProduct.thumbnail || "");
                setErrorMsg(null);
            } catch (err) {
                if (!active) return;
                setErrorMsg(
                    err instanceof Error
                        ? err.message
                        : "Unable to load this digital product."
                );
            } finally {
                if (active) setIsLoading(false);
            }
        };

        void initLoad();
        return () => {
            active = false;
        };
    }, [productId]);

    // Check if product is in user's wishlist when signed in
    useEffect(() => {
        if (!user || !productId) return;
        let active = true;
        const checkWishlist = async () => {
            try {
                const res = await apiClient<WishlistResponse>("/users/wishlist", {
                    requireAuth: true,
                });
                if (!active) return;
                const ids = res.wishlistIds || [];
                setIsWishlisted(ids.includes(productId));
            } catch {
                // Ignore non-critical wishlist check errors
            }
        };
        void checkWishlist();
        return () => {
            active = false;
        };
    }, [user, productId]);

    const galleryImages = useMemo(() => {
        if (!product) return [];
        const list = [product.thumbnail, ...(product.previewImages || [])].filter(
            Boolean
        );
        return Array.from(new Set(list));
    }, [product]);

    const myExistingReview = useMemo(() => {
        if (!user) return null;
        return reviews.find((r) => r.buyerId === user.id) || null;
    }, [reviews, user]);

    const isOwnProduct = Boolean(user && product && user.id === product.sellerId);

    const handleRequireAuth = (actionLabel: string) => {
        toast.info(`Please log in to ${actionLabel}.`);
        router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`);
    };

    const handleBuyNow = () => {
        if (!product) return;
        if (!user) {
            handleRequireAuth("purchase this digital asset");
            return;
        }
        if (!isInCart(product._id)) {
            addToCart(product);
        }
        router.push("/checkout");
    };

    const handleAddToCart = () => {
        if (!product) return;
        if (!user) {
            handleRequireAuth("add items to your cart");
            return;
        }
        addToCart(product);
    };

    const handleToggleWishlist = async () => {
        if (!product) return;
        if (!user) {
            handleRequireAuth("save items to your wishlist");
            return;
        }
        setWishlistBusy(true);
        try {
            if (isWishlisted) {
                await apiClient(`/users/wishlist/${product._id}`, {
                    method: "DELETE",
                    requireAuth: true,
                });
                setIsWishlisted(false);
                toast.info("Removed from wishlist.");
            } else {
                await apiClient("/users/wishlist", {
                    method: "POST",
                    body: { productId: product._id },
                    requireAuth: true,
                });
                setIsWishlisted(true);
                toast.success("Saved to your wishlist.");
            }
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to update wishlist."
            );
        } finally {
            setWishlistBusy(false);
        }
    };

    const handleStartEdit = (rev: ReviewItem) => {
        setEditingReviewId(rev._id);
        setRating(rev.rating);
        setComment(rev.comment);
    };

    const handleCancelEdit = () => {
        setEditingReviewId(null);
        setRating(5);
        setComment("");
    };

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!product) return;
        if (!user) {
            handleRequireAuth("submit a review");
            return;
        }
        if (comment.trim().length < 5) {
            toast.error("Please write at least 5 characters for your review.");
            return;
        }

        setSubmittingReview(true);
        try {
            if (editingReviewId) {
                await apiClient(`/reviews/${editingReviewId}`, {
                    method: "PATCH",
                    body: { rating, comment: comment.trim() },
                    requireAuth: true,
                });
                toast.success("Your review has been updated.");
                setEditingReviewId(null);
            } else {
                await apiClient("/reviews", {
                    method: "POST",
                    body: {
                        productId: product._id,
                        rating,
                        comment: comment.trim(),
                    },
                    requireAuth: true,
                });
                toast.success("Thank you! Your verified review has been published.");
            }
            setComment("");
            setRating(5);
            await refreshProductDetails();
        } catch (err) {
            const msg =
                err instanceof ApiClientError
                    ? err.message
                    : "Could not submit your review.";
            toast.error(msg);
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleDeleteReview = async (reviewId: string) => {
        try {
            await apiClient(`/reviews/${reviewId}`, {
                method: "DELETE",
                requireAuth: true,
            });
            toast.success("Your review has been deleted.");
            if (editingReviewId === reviewId) {
                handleCancelEdit();
            }
            await refreshProductDetails();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Could not delete review."
            );
        }
    };

    if (isLoading) {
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

    if (errorMsg || !product) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
                <div className="neo-card bg-white p-10">
                    <h1 className="font-display text-2xl font-bold text-[#111827]">
                        Product Not Available
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        {errorMsg || "This product could not be found."}
                    </p>
                    <Link href="/explore" className="neo-btn neo-btn-primary mt-6">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Explore
                    </Link>
                </div>
            </div>
        );
    }

    const effectivePrice = getEffectivePrice(product);
    const hasDiscount =
        typeof product.discountPrice === "number" &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price;
    const discountPercent = hasDiscount
        ? Math.round(((product.price - effectivePrice) / product.price) * 100)
        : 0;
    const inCart = isInCart(product._id);
    const inCompare = isInCompare(product._id);
    const lastUpdatedLabel = new Date(
        product.updatedAt || product.createdAt
    ).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });

    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            {/* Breadcrumb Header */}
            <div className="border-b-[1.5px] border-[#111827] bg-white">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
                    <Link
                        href="/explore"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111827] hover:text-[#4f46e5]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Explore
                    </Link>
                    <div className="flex items-center gap-2 text-xs">
                        <Link
                            href={`/explore?category=${encodeURIComponent(
                                product.categorySlug
                            )}`}
                            className="neo-badge bg-[#facc15] text-[#111827]"
                        >
                            {product.categoryName}
                        </Link>
                        <span className="neo-badge bg-[#f6f4ee] text-[#111827]">
                            {product.fileType} · {product.fileSize}
                        </span>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                {/* Main Product Grid: Gallery + Purchase Panel */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Left: Interactive Preview Gallery */}
                    <div className="lg:col-span-7">
                        <div className="neo-card overflow-hidden bg-white">
                            <div className="relative aspect-[16/10] w-full overflow-hidden border-b-[1.5px] border-[#111827] bg-slate-100">
                                {activeImage ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={activeImage}
                                        alt={product.title}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center font-mono-data text-xs uppercase text-slate-500">
                                        No preview image
                                    </div>
                                )}
                                {hasDiscount && (
                                    <span className="neo-badge absolute left-4 top-4 bg-[#ff6b6b] text-[#111827]">
                                        SAVE {discountPercent}%
                                    </span>
                                )}
                            </div>

                            {/* Gallery Thumbnail Selector */}
                            {galleryImages.length > 1 && (
                                <div className="flex flex-wrap items-center gap-3 bg-[#f6f4ee] p-4">
                                    {galleryImages.map((img, idx) => (
                                        <button
                                            key={img}
                                            type="button"
                                            onClick={() => setActiveImage(img)}
                                            aria-label={`View preview image ${idx + 1}`}
                                            className={`relative h-16 w-24 overflow-hidden rounded-lg border-[1.5px] transition-all ${
                                                activeImage === img
                                                    ? "border-[#4f46e5] ring-2 ring-[#4f46e5]"
                                                    : "border-[#111827]/40 opacity-80 hover:opacity-100"
                                            }`}
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={img}
                                                alt={`${product.title} preview ${idx + 1}`}
                                                className="h-full w-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Full Description + Version Update Notes */}
                        <div className="neo-card mt-8 bg-white p-6 sm:p-8">
                            <h2 className="font-display text-xl font-bold text-[#111827]">
                                About This Digital Asset
                            </h2>
                            <p className="mt-3 text-base font-medium leading-relaxed text-[#111827]">
                                {product.shortDescription}
                            </p>
                            {product.fullDescription && (
                                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                                    {product.fullDescription}
                                </p>
                            )}

                            {/* Tags */}
                            {Array.isArray(product.tags) && product.tags.length > 0 && (
                                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
                                    <Tag className="h-4 w-4 text-slate-500" />
                                    {product.tags.map((tag) => (
                                        <Link
                                            key={tag}
                                            href={`/explore?q=${encodeURIComponent(tag)}`}
                                            className="font-mono-data rounded-md border border-[#111827]/25 bg-[#f6f4ee] px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#facc15]"
                                        >
                                            #{tag}
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {/* Product Update Notes (Opt 5) */}
                            {Array.isArray(product.updateNotes) &&
                                product.updateNotes.length > 0 && (
                                    <div className="mt-6 border-t border-slate-200 pt-5">
                                        <h3 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111827]">
                                            <History className="h-4 w-4 text-[#4f46e5]" />
                                            Release & Update History
                                        </h3>
                                        <div className="mt-3 space-y-2.5">
                                            {product.updateNotes.map((entry, idx) => (
                                                <div
                                                    key={idx}
                                                    className="rounded-lg border border-[#111827]/20 bg-[#f6f4ee] p-3 text-xs"
                                                >
                                                    <div className="flex items-center justify-between font-mono-data font-bold text-[#111827]">
                                                        <span>v{entry.version}</span>
                                                        <span className="text-slate-500">
                                                            {new Date(
                                                                entry.releasedAt
                                                            ).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-slate-700">
                                                        {entry.note}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                        </div>
                    </div>

                    {/* Right: Sticky Purchase & Creator Card */}
                    <div className="lg:col-span-5">
                        <div className="neo-card sticky top-24 bg-white p-6">
                            <div className="flex items-center justify-between gap-2">
                                <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                    Verified Digital License
                                </span>
                                <span className="inline-flex items-center gap-1 font-mono-data text-sm font-bold text-[#111827]">
                                    <Star className="h-4 w-4 fill-[#facc15] text-[#111827]" />
                                    {product.averageRating > 0
                                        ? product.averageRating.toFixed(1)
                                        : "New"}
                                    <span className="font-normal text-slate-500">
                                        ({product.reviewCount} reviews)
                                    </span>
                                </span>
                            </div>

                            <h1 className="mt-4 font-display text-2xl font-bold leading-tight text-[#111827] sm:text-3xl">
                                {product.title}
                            </h1>

                            {/* Price Block */}
                            <div className="mt-5 flex items-baseline gap-3 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-4 font-mono-data">
                                <span className="text-3xl font-bold text-[#111827]">
                                    ${effectivePrice.toFixed(2)}
                                </span>
                                {hasDiscount && (
                                    <span className="text-base font-medium text-slate-400 line-through">
                                        ${product.price.toFixed(2)}
                                    </span>
                                )}
                                <span className="ml-auto text-xs font-bold uppercase text-slate-600">
                                    {product.totalSales} sales
                                </span>
                            </div>

                            {/* Primary Buy / Cart / Wishlist / Compare Actions (Buyers & Guests Only) */}
                            {!user || user.role === "buyer" ? (
                                <div className="mt-5 space-y-2.5">
                                    <button
                                        type="button"
                                        onClick={handleBuyNow}
                                        className="neo-btn neo-btn-primary w-full py-3 text-base"
                                    >
                                        <Zap className="h-4 w-4" />
                                        Buy Now — Instant Checkout
                                    </button>

                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            type="button"
                                            onClick={handleAddToCart}
                                            className={`neo-btn col-span-1 py-2.5 text-xs ${
                                                inCart ? "neo-btn-yellow" : "neo-btn-outline"
                                            }`}
                                        >
                                            {inCart ? (
                                                <>
                                                    <Check className="h-4 w-4" />
                                                    In Cart
                                                </>
                                            ) : (
                                                <>
                                                    <ShoppingCart className="h-4 w-4" />
                                                    Add
                                                </>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={wishlistBusy}
                                            onClick={handleToggleWishlist}
                                            className={`neo-btn col-span-1 py-2.5 text-xs ${
                                                isWishlisted
                                                    ? "bg-[#ff6b6b] text-[#111827]"
                                                    : "neo-btn-outline"
                                            }`}
                                        >
                                            <Heart
                                                className={`h-4 w-4 ${
                                                    isWishlisted ? "fill-[#111827]" : ""
                                                }`}
                                            />
                                            {isWishlisted ? "Saved" : "Wishlist"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => toggleCompare(product)}
                                            className={`neo-btn col-span-1 py-2.5 text-xs ${
                                                inCompare
                                                    ? "bg-[#a78bfa] text-[#111827]"
                                                    : "neo-btn-outline"
                                            }`}
                                        >
                                            <Scale className="h-4 w-4" />
                                            {inCompare ? "Added" : "Compare"}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-5 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-3.5 text-xs text-slate-700">
                                    <p className="font-mono-data font-bold uppercase text-[#111827]">
                                        Viewing as {user.role}
                                    </p>
                                    <p className="mt-1">
                                        Purchasing, Cart, Wishlist, and Compare are reserved
                                        for Buyer accounts.
                                    </p>
                                </div>
                            )}

                            {/* Technical Metadata Grid */}
                            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-200 pt-5 text-xs">
                                <div className="rounded-lg border border-[#111827]/15 bg-[#f6f4ee] p-3">
                                    <span className="inline-flex items-center gap-1 font-mono-data font-bold uppercase text-slate-500">
                                        <FileCode2 className="h-3.5 w-3.5" />
                                        Format
                                    </span>
                                    <p className="mt-1 font-mono-data text-sm font-bold text-[#111827]">
                                        {product.fileType}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-[#111827]/15 bg-[#f6f4ee] p-3">
                                    <span className="inline-flex items-center gap-1 font-mono-data font-bold uppercase text-slate-500">
                                        <HardDrive className="h-3.5 w-3.5" />
                                        File Size
                                    </span>
                                    <p className="mt-1 font-mono-data text-sm font-bold text-[#111827]">
                                        {product.fileSize}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-[#111827]/15 bg-[#f6f4ee] p-3">
                                    <span className="inline-flex items-center gap-1 font-mono-data font-bold uppercase text-slate-500">
                                        <Calendar className="h-3.5 w-3.5" />
                                        Last Updated
                                    </span>
                                    <p className="mt-1 font-mono-data text-sm font-bold text-[#111827]">
                                        {lastUpdatedLabel}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-[#111827]/15 bg-[#f6f4ee] p-3">
                                    <span className="inline-flex items-center gap-1 font-mono-data font-bold uppercase text-slate-500">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        Version
                                    </span>
                                    <p className="mt-1 font-mono-data text-sm font-bold text-[#111827]">
                                        v{product.version || "1.0.0"}
                                    </p>
                                </div>
                            </div>

                            {/* Seller Public Profile Card */}
                            <div className="mt-6 border-t border-slate-200 pt-5">
                                <p className="font-mono-data text-[11px] font-bold uppercase text-slate-500">
                                    Created By
                                </p>
                                <Link
                                    href={`/sellers/${product.sellerId}`}
                                    className="mt-2 flex items-center gap-3 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-3 transition-colors hover:bg-[#facc15]/35"
                                >
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border-[1.5px] border-[#111827] bg-white font-display text-sm font-bold text-[#111827]">
                                        {seller?.image ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={seller.image}
                                                alt={seller.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            product.sellerName.slice(0, 2).toUpperCase()
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                            <span className="truncate text-sm font-bold text-[#111827]">
                                                {seller?.sellerApplication?.storeName ||
                                                    product.sellerName}
                                            </span>
                                            {seller?.sellerVerification?.isVerified && (
                                                <BadgeCheck
                                                    className="h-4 w-4 shrink-0 fill-[#2dd4bf] text-[#111827]"
                                                    aria-label="Verified Creator"
                                                />
                                            )}
                                        </div>
                                        <p className="truncate text-xs text-slate-600">
                                            {product.sellerName} · View Public Store →
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Verified Customer Reviews Section */}
                <section className="mt-12">
                    <div className="neo-card bg-white p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
                            <div>
                                <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                    Verified Purchasers Only
                                </span>
                                <h2 className="mt-2 font-display text-2xl font-bold text-[#111827]">
                                    Customer Reviews ({reviews.length})
                                </h2>
                            </div>
                            <div className="flex items-center gap-2 font-mono-data text-lg font-bold text-[#111827]">
                                <Star className="h-5 w-5 fill-[#facc15] text-[#111827]" />
                                {product.averageRating > 0
                                    ? `${product.averageRating.toFixed(1)} / 5.0`
                                    : "No ratings yet"}
                            </div>
                        </div>

                        {/* Write / Edit Review Form */}
                        <div className="mt-6 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-5">
                            {!user ? (
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-sm font-medium text-slate-700">
                                        Purchased this asset? Sign in to leave a verified
                                        customer review.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRequireAuth("write a review")
                                        }
                                        className="neo-btn neo-btn-yellow py-2 text-xs"
                                    >
                                        Login to Review
                                    </button>
                                </div>
                            ) : isOwnProduct ? (
                                <p className="text-sm font-semibold text-slate-700">
                                    Creators cannot submit reviews on their own products.
                                </p>
                            ) : myExistingReview && !editingReviewId ? (
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-sm font-semibold text-[#111827]">
                                        You have already submitted a verified review for
                                        this product.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => handleStartEdit(myExistingReview)}
                                        className="neo-btn neo-btn-outline py-2 text-xs"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        Edit Your Review
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmitReview} className="space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-display text-base font-bold text-[#111827]">
                                            {editingReviewId
                                                ? "Edit Your Verified Review"
                                                : "Write a Verified Review"}
                                        </h3>
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setRating(star)}
                                                    aria-label={`Rate ${star} stars`}
                                                    className="p-0.5 transition-transform hover:scale-110"
                                                >
                                                    <Star
                                                        className={`h-5 w-5 ${
                                                            star <= rating
                                                                ? "fill-[#facc15] text-[#111827]"
                                                                : "text-slate-400"
                                                        }`}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <textarea
                                        rows={3}
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Share your honest feedback on code quality, design polish, and documentation..."
                                        className="neo-input h-auto min-h-[90px] w-full py-2.5"
                                    />

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="submit"
                                            disabled={submittingReview}
                                            className="neo-btn neo-btn-primary py-2 text-xs"
                                        >
                                            {submittingReview
                                                ? "Saving..."
                                                : editingReviewId
                                                ? "Update Review"
                                                : "Publish Review"}
                                        </button>
                                        {editingReviewId && (
                                            <button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                className="neo-btn neo-btn-outline py-2 text-xs"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Reviews List */}
                        {reviews.length === 0 ? (
                            <p className="mt-6 text-center text-sm text-slate-600">
                                No customer reviews yet. Be the first verified purchaser
                                to review this product!
                            </p>
                        ) : (
                            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                                {reviews.map((rev) => {
                                    const isOwner = Boolean(
                                        user && rev.buyerId === user.id
                                    );
                                    return (
                                        <article
                                            key={rev._id}
                                            className="rounded-xl border-[1.5px] border-[#111827] bg-white p-5"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#111827] bg-[#f6f4ee] font-display text-xs font-bold text-[#111827]">
                                                        {rev.buyerImage ? (
                                                            // eslint-disable-next-line @next/next/no-img-element
                                                            <img
                                                                src={rev.buyerImage}
                                                                alt={rev.buyerName}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            rev.buyerName
                                                                .slice(0, 2)
                                                                .toUpperCase()
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-[#111827]">
                                                            {rev.buyerName}
                                                        </p>
                                                        <p className="font-mono-data text-[11px] text-slate-500">
                                                            {new Date(
                                                                rev.createdAt
                                                            ).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-0.5">
                                                    {Array.from({ length: 5 }).map(
                                                        (_, i) => (
                                                            <Star
                                                                key={i}
                                                                className={`h-3.5 w-3.5 ${
                                                                    i < rev.rating
                                                                        ? "fill-[#facc15] text-[#111827]"
                                                                        : "text-slate-300"
                                                                }`}
                                                            />
                                                        )
                                                    )}
                                                </div>
                                            </div>

                                            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                                {rev.comment}
                                            </p>

                                            {isOwner && (
                                                <div className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleStartEdit(rev)
                                                        }
                                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4f46e5] hover:underline"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteReview(rev._id)
                                                        }
                                                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
