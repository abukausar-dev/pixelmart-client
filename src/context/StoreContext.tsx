"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import type { CartItem, CompareItem, Product } from "@/types/marketplace";

const MAX_COMPARE_ITEMS = 3;

const EMPTY_CART: CartItem[] = [];
const EMPTY_COMPARE: CompareItem[] = [];

const storeListeners = new Set<() => void>();
const snapshotCache = new Map<string, { raw: string | null; parsed: unknown }>();

function getCartKey(userId: string) {
    return `pixelmart_cart_${userId}`;
}

function getCompareKey(userId: string) {
    return `pixelmart_compare_${userId}`;
}

function notifyStoreListeners() {
    storeListeners.forEach((listener) => listener());
}

function subscribeToStore(listener: () => void) {
    storeListeners.add(listener);

    const handleStorage = (event: StorageEvent) => {
        if (
            event.key &&
            (event.key.startsWith("pixelmart_cart_") ||
                event.key.startsWith("pixelmart_compare_"))
        ) {
            listener();
        }
    };

    if (typeof window !== "undefined") {
        window.addEventListener("storage", handleStorage);
    }

    return () => {
        storeListeners.delete(listener);
        if (typeof window !== "undefined") {
            window.removeEventListener("storage", handleStorage);
        }
    };
}

function readCachedList<T>(key: string, emptyFallback: T[]): T[] {
    if (typeof window === "undefined") return emptyFallback;
    try {
        const raw = window.localStorage.getItem(key);
        const cached = snapshotCache.get(key);
        if (cached && cached.raw === raw) {
            return cached.parsed as T[];
        }
        if (!raw) {
            snapshotCache.set(key, { raw: null, parsed: emptyFallback });
            return emptyFallback;
        }
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) ? (parsed as T[]) : emptyFallback;
        snapshotCache.set(key, { raw, parsed: list });
        return list;
    } catch {
        return emptyFallback;
    }
}

function writeCachedList<T>(key: string, items: T[]) {
    if (typeof window === "undefined") return;
    const raw = JSON.stringify(items);
    snapshotCache.set(key, { raw, parsed: items });
    window.localStorage.setItem(key, raw);
    notifyStoreListeners();
}

export function getEffectivePrice(item: {
    price: number;
    discountPrice?: number | null;
}): number {
    if (
        typeof item.discountPrice === "number" &&
        item.discountPrice > 0 &&
        item.discountPrice < item.price
    ) {
        return item.discountPrice;
    }
    return item.price;
}

interface StoreContextValue {
    cart: CartItem[];
    cartCount: number;
    cartSubtotal: number;
    addToCart: (product: Product | CartItem) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
    isInCart: (productId: string) => boolean;
    compareList: CompareItem[];
    compareCount: number;
    toggleCompare: (product: Product | CompareItem) => void;
    removeFromCompare: (productId: string) => void;
    clearCompare: () => void;
    isInCompare: (productId: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
    const { data: session } = useSession();
    const userId = session?.user?.id || null;

    const getUserCartSnapshot = useCallback((): CartItem[] => {
        if (!userId) return EMPTY_CART;
        return readCachedList<CartItem>(getCartKey(userId), EMPTY_CART);
    }, [userId]);

    const getUserCompareSnapshot = useCallback((): CompareItem[] => {
        if (!userId) return EMPTY_COMPARE;
        return readCachedList<CompareItem>(getCompareKey(userId), EMPTY_COMPARE);
    }, [userId]);

    const cart = useSyncExternalStore(
        subscribeToStore,
        getUserCartSnapshot,
        () => EMPTY_CART
    );
    const compareList = useSyncExternalStore(
        subscribeToStore,
        getUserCompareSnapshot,
        () => EMPTY_COMPARE
    );

    const addToCart = useCallback(
        (product: Product | CartItem) => {
            if (!userId) {
                toast.info("Please log in to add digital assets to your cart.");
                return;
            }
            const key = getCartKey(userId);
            const current = readCachedList<CartItem>(key, EMPTY_CART);
            if (current.some((item) => item._id === product._id)) {
                toast.info("This digital asset is already in your cart.");
                return;
            }

            const nextItem: CartItem = {
                _id: product._id,
                title: product.title,
                thumbnail: product.thumbnail,
                categoryName: product.categoryName,
                sellerId: product.sellerId,
                sellerName: product.sellerName,
                price: product.price,
                discountPrice: product.discountPrice ?? null,
                fileType: product.fileType,
                fileSize: product.fileSize,
            };

            writeCachedList(key, [...current, nextItem]);
            toast.success(`Added "${product.title}" to cart.`);
        },
        [userId]
    );

    const removeFromCart = useCallback(
        (productId: string) => {
            if (!userId) return;
            const key = getCartKey(userId);
            const current = readCachedList<CartItem>(key, EMPTY_CART);
            writeCachedList(
                key,
                current.filter((item) => item._id !== productId)
            );
            toast.info("Removed item from cart.");
        },
        [userId]
    );

    const clearCart = useCallback(() => {
        if (!userId) return;
        writeCachedList<CartItem>(getCartKey(userId), []);
    }, [userId]);

    const isInCart = useCallback(
        (productId: string) => cart.some((item) => item._id === productId),
        [cart]
    );

    const toggleCompare = useCallback(
        (product: Product | CompareItem) => {
            if (!userId) {
                toast.info("Please log in to compare digital assets.");
                return;
            }
            const key = getCompareKey(userId);
            const current = readCachedList<CompareItem>(key, EMPTY_COMPARE);
            const exists = current.some((item) => item._id === product._id);

            if (exists) {
                writeCachedList(
                    key,
                    current.filter((item) => item._id !== product._id)
                );
                toast.info("Removed from comparison.");
                return;
            }

            if (current.length >= MAX_COMPARE_ITEMS) {
                toast.error(
                    `You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`
                );
                return;
            }

            const nextItem: CompareItem = {
                _id: product._id,
                title: product.title,
                thumbnail: product.thumbnail,
                categoryName: product.categoryName,
                sellerName: product.sellerName,
                price: product.price,
                discountPrice: product.discountPrice ?? null,
                fileType: product.fileType,
                fileSize: product.fileSize,
                averageRating: product.averageRating ?? 0,
                reviewCount: product.reviewCount ?? 0,
                totalSales: product.totalSales ?? 0,
                shortDescription: product.shortDescription ?? "",
            };

            writeCachedList(key, [...current, nextItem]);
            toast.success(
                `Added to compare (${current.length + 1}/${MAX_COMPARE_ITEMS}).`
            );
        },
        [userId]
    );

    const removeFromCompare = useCallback(
        (productId: string) => {
            if (!userId) return;
            const key = getCompareKey(userId);
            const current = readCachedList<CompareItem>(key, EMPTY_COMPARE);
            writeCachedList(
                key,
                current.filter((item) => item._id !== productId)
            );
        },
        [userId]
    );

    const clearCompare = useCallback(() => {
        if (!userId) return;
        writeCachedList<CompareItem>(getCompareKey(userId), []);
    }, [userId]);

    const isInCompare = useCallback(
        (productId: string) => compareList.some((item) => item._id === productId),
        [compareList]
    );

    const cartSubtotal = useMemo(
        () => cart.reduce((sum, item) => sum + getEffectivePrice(item), 0),
        [cart]
    );

    const value = useMemo<StoreContextValue>(
        () => ({
            cart,
            cartCount: cart.length,
            cartSubtotal,
            addToCart,
            removeFromCart,
            clearCart,
            isInCart,
            compareList,
            compareCount: compareList.length,
            toggleCompare,
            removeFromCompare,
            clearCompare,
            isInCompare,
        }),
        [
            cart,
            cartSubtotal,
            addToCart,
            removeFromCart,
            clearCart,
            isInCart,
            compareList,
            toggleCompare,
            removeFromCompare,
            clearCompare,
            isInCompare,
        ]
    );

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
    const context = useContext(StoreContext);
    if (!context) {
        throw new Error("useStore must be used within a StoreProvider.");
    }
    return context;
}
