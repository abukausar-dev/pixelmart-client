"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import type { CartItem, CompareItem, Product } from "@/types/marketplace";

const CART_STORAGE_KEY = "pixelmart_cart_v1";
const COMPARE_STORAGE_KEY = "pixelmart_compare_v1";
const MAX_COMPARE_ITEMS = 3;

const EMPTY_CART: CartItem[] = [];
const EMPTY_COMPARE: CompareItem[] = [];

const storeListeners = new Set<() => void>();
let cachedCartRaw: string | null = null;
let cachedCart: CartItem[] = EMPTY_CART;
let cachedCompareRaw: string | null = null;
let cachedCompare: CompareItem[] = EMPTY_COMPARE;

function notifyStoreListeners() {
    storeListeners.forEach((listener) => listener());
}

function subscribeToStore(listener: () => void) {
    storeListeners.add(listener);

    const handleStorage = (event: StorageEvent) => {
        if (event.key === CART_STORAGE_KEY || event.key === COMPARE_STORAGE_KEY) {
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

function getCartSnapshot(): CartItem[] {
    if (typeof window === "undefined") return EMPTY_CART;
    try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY);
        if (raw === cachedCartRaw) return cachedCart;
        cachedCartRaw = raw;
        if (!raw) {
            cachedCart = EMPTY_CART;
            return cachedCart;
        }
        const parsed = JSON.parse(raw);
        cachedCart = Array.isArray(parsed) ? parsed : EMPTY_CART;
        return cachedCart;
    } catch {
        return EMPTY_CART;
    }
}

function getCompareSnapshot(): CompareItem[] {
    if (typeof window === "undefined") return EMPTY_COMPARE;
    try {
        const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
        if (raw === cachedCompareRaw) return cachedCompare;
        cachedCompareRaw = raw;
        if (!raw) {
            cachedCompare = EMPTY_COMPARE;
            return cachedCompare;
        }
        const parsed = JSON.parse(raw);
        cachedCompare = Array.isArray(parsed) ? parsed : EMPTY_COMPARE;
        return cachedCompare;
    } catch {
        return EMPTY_COMPARE;
    }
}

function writeCart(items: CartItem[]) {
    if (typeof window === "undefined") return;
    const raw = JSON.stringify(items);
    cachedCartRaw = raw;
    cachedCart = items;
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    notifyStoreListeners();
}

function writeCompare(items: CompareItem[]) {
    if (typeof window === "undefined") return;
    const raw = JSON.stringify(items);
    cachedCompareRaw = raw;
    cachedCompare = items;
    window.localStorage.setItem(COMPARE_STORAGE_KEY, raw);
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
    const cart = useSyncExternalStore(
        subscribeToStore,
        getCartSnapshot,
        () => EMPTY_CART
    );
    const compareList = useSyncExternalStore(
        subscribeToStore,
        getCompareSnapshot,
        () => EMPTY_COMPARE
    );

    const addToCart = useCallback((product: Product | CartItem) => {
        const current = getCartSnapshot();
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

        writeCart([...current, nextItem]);
        toast.success(`Added "${product.title}" to cart.`);
    }, []);

    const removeFromCart = useCallback((productId: string) => {
        const current = getCartSnapshot();
        const next = current.filter((item) => item._id !== productId);
        writeCart(next);
        toast.info("Removed item from cart.");
    }, []);

    const clearCart = useCallback(() => {
        writeCart([]);
    }, []);

    const isInCart = useCallback(
        (productId: string) => cart.some((item) => item._id === productId),
        [cart]
    );

    const toggleCompare = useCallback((product: Product | CompareItem) => {
        const current = getCompareSnapshot();
        const exists = current.some((item) => item._id === product._id);

        if (exists) {
            writeCompare(current.filter((item) => item._id !== product._id));
            toast.info("Removed from comparison.");
            return;
        }

        if (current.length >= MAX_COMPARE_ITEMS) {
            toast.error(`You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`);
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

        writeCompare([...current, nextItem]);
        toast.success(
            `Added to compare (${current.length + 1}/${MAX_COMPARE_ITEMS}).`
        );
    }, []);

    const removeFromCompare = useCallback((productId: string) => {
        const current = getCompareSnapshot();
        writeCompare(current.filter((item) => item._id !== productId));
    }, []);

    const clearCompare = useCallback(() => {
        writeCompare([]);
    }, []);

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
