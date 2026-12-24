"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { LayoutDashboard, LogOut, Menu, Scale, ShoppingCart, X } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { useStore } from "@/context/StoreContext";
import { SessionUser } from "@/types/user";
import { PixelMartLogo } from "./BrandAndProgress";

const NAV_LINKS = [
    { label: "Home", href: "/" },
    { label: "Explore Products", href: "/explore" },
    { label: "Become a Seller", href: "/become-a-seller" },
];

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, isPending } = useSession();
    const { cartCount, compareCount } = useStore();
    const [mobileOpen, setMobileOpen] = useState(false);

    const user = session?.user as SessionUser | undefined;
    const isBuyer = user?.role === "buyer";
    const showBecomeSeller = !user || isBuyer;
    const dashboardHref = `/dashboard/${user?.role || "buyer"}`;
    const visibleNavLinks = NAV_LINKS.filter(
        (item) => item.href !== "/become-a-seller" || showBecomeSeller
    );

    const handleLogout = async () => {
        await signOut();
        toast.success("Signed out successfully.");
        setMobileOpen(false);
        router.push("/");
    };

    return (
        <header className="sticky top-0 z-40 border-b-[1.5px] border-[#111827] bg-[#f6f4ee]/95 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <PixelMartLogo />

                {/* Desktop Nav */}
                <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
                    {visibleNavLinks.map((item) => {
                        const isActive =
                            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${isActive
                                        ? "border-[1.5px] border-[#111827] bg-[#facc15] text-[#111827]"
                                        : "text-slate-700 hover:bg-white hover:text-[#111827]"
                                    }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Desktop Auth & Store Actions */}
                <div className="hidden items-center gap-2.5 md:flex">
                    {isPending ? (
                        <div className="h-9 w-36 animate-pulse rounded-lg border border-slate-300 bg-white/70" />
                    ) : user ? (
                        <>
                            {isBuyer && compareCount > 0 && (
                                <Link
                                    href="/compare"
                                    aria-label={`Compare ${compareCount} products`}
                                    className="neo-btn bg-[#a78bfa] px-2.5 py-2 text-[#111827]"
                                >
                                    <Scale className="h-4 w-4 text-[#111827]" />
                                    <span className="font-mono-data text-xs font-bold">
                                        {compareCount}
                                    </span>
                                </Link>
                            )}
                            {isBuyer && (
                                <Link
                                    href="/checkout"
                                    aria-label={`Shopping cart with ${cartCount} items`}
                                    title="View Cart & Checkout"
                                    className="neo-btn bg-[#2dd4bf] px-3 py-2 text-[#111827]"
                                >
                                    <ShoppingCart className="h-4 w-4 text-[#111827]" strokeWidth={2.25} />
                                    <span>Cart</span>
                                    {cartCount > 0 && (
                                        <span className="font-mono-data rounded-full border border-[#111827] bg-[#facc15] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#111827]">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                            )}
                            <Link href={dashboardHref} className="neo-btn neo-btn-yellow py-2">
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="neo-btn neo-btn-outline py-2"
                            >
                                <LogOut className="h-4 w-4" />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="neo-btn neo-btn-outline py-2">
                                Login
                            </Link>
                            <Link href="/register" className="neo-btn neo-btn-primary py-2">
                                Register
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Store & Menu Toggle */}
                <div className="flex items-center gap-2 md:hidden">
                    {!isPending && isBuyer && (
                        <Link
                            href="/checkout"
                            aria-label={`Shopping cart with ${cartCount} items`}
                            className="neo-btn bg-[#2dd4bf] px-2.5 py-2 text-[#111827]"
                        >
                            <ShoppingCart className="h-4 w-4 text-[#111827]" strokeWidth={2.25} />
                            {cartCount > 0 && (
                                <span className="font-mono-data rounded-full border border-[#111827] bg-[#facc15] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#111827]">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="neo-btn neo-btn-outline p-2"
                        aria-label="Toggle navigation menu"
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Panel */}
            {mobileOpen && (
                <div className="border-t-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-4 md:hidden">
                    <div className="flex flex-col gap-2">
                        {visibleNavLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg border-[1.5px] border-[#111827] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#111827]"
                            >
                                {item.label}
                            </Link>
                        ))}

                        {!isPending && user && compareCount > 0 && (
                            <Link
                                href="/compare"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center justify-between rounded-lg border-[1.5px] border-[#111827] bg-[#a78bfa] px-3.5 py-2.5 text-sm font-semibold text-[#111827]"
                            >
                                <span className="inline-flex items-center gap-2">
                                    <Scale className="h-4 w-4" />
                                    Compare Products
                                </span>
                                <span className="font-mono-data text-xs font-bold">
                                    {compareCount}/3
                                </span>
                            </Link>
                        )}

                        <div className="mt-2 flex flex-col gap-2 border-t border-slate-300 pt-3">
                            {user ? (
                                <>
                                    <Link
                                        href={dashboardHref}
                                        onClick={() => setMobileOpen(false)}
                                        className="neo-btn neo-btn-yellow w-full"
                                    >
                                        <LayoutDashboard className="h-4 w-4" />
                                        Dashboard ({user.role || "buyer"})
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="neo-btn neo-btn-outline w-full"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileOpen(false)}
                                        className="neo-btn neo-btn-outline w-full"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileOpen(false)}
                                        className="neo-btn neo-btn-primary w-full"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}