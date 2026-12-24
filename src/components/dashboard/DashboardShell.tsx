"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    CreditCard,
    DollarSign,
    Heart,
    Home,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageSquare,
    Package,
    PlusCircle,
    Receipt,
    ShieldCheck,
    ShoppingBag,
    Star,
    Tag,
    TrendingUp,
    User,
    UserCheck,
    Users,
    X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { PixelMartLogo } from "@/components/shared/BrandAndProgress";
import type { SessionUser, UserRole } from "@/types/user";

interface NavItem {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
    buyer: [
        { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
        { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
        { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
        { label: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
        { label: "Profile", href: "/dashboard/buyer/profile", icon: User },
    ],
    seller: [
        { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
        { label: "Add Product", href: "/dashboard/seller/products/add", icon: PlusCircle },
        { label: "My Products", href: "/dashboard/seller/products", icon: Package },
        { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
        { label: "Earnings", href: "/dashboard/seller/earnings", icon: DollarSign },
        { label: "Reviews", href: "/dashboard/seller/reviews", icon: MessageSquare },
        { label: "Profile", href: "/dashboard/seller/profile", icon: User },
    ],
    admin: [
        { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { label: "Users", href: "/dashboard/admin/users", icon: Users },
        { label: "Seller Applications", href: "/dashboard/admin/sellers", icon: UserCheck },
        { label: "Products", href: "/dashboard/admin/products", icon: Package },
        { label: "Orders", href: "/dashboard/admin/orders", icon: Receipt },
        { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
        { label: "Reviews", href: "/dashboard/admin/reviews", icon: ShieldCheck },
        { label: "Coupons", href: "/dashboard/admin/coupons", icon: Tag },
    ],
};

const ROLE_META: Record<
    UserRole,
    { label: string; badgeClass: string }
> = {
    buyer: {
        label: "Buyer Workspace",
        badgeClass: "bg-[#2dd4bf] text-[#111827]",
    },
    seller: {
        label: "Seller Studio",
        badgeClass: "bg-[#facc15] text-[#111827]",
    },
    admin: {
        label: "Admin Console",
        badgeClass: "bg-[#a78bfa] text-[#111827]",
    },
};

interface DashboardShellProps {
    role: UserRole;
    children: React.ReactNode;
}

export function DashboardShell({ role, children }: DashboardShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const [mobileOpen, setMobileOpen] = useState(false);

    const user = session?.user as SessionUser | undefined;
    const navItems = ROLE_NAV_ITEMS[role];
    const meta = ROLE_META[role];

    const handleLogout = async () => {
        await signOut();
        toast.success("Signed out successfully.");
        router.push("/");
    };

    const isItemActive = (href: string) => {
        const rootHref = `/dashboard/${role}`;
        if (href === rootHref) {
            return pathname === rootHref;
        }
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const sidebarNav = (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b-[1.5px] border-[#111827] px-5">
                <PixelMartLogo />
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-[#111827] p-1.5 text-[#111827] lg:hidden"
                    aria-label="Close sidebar"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="border-b-[1.5px] border-[#111827] bg-[#f6f4ee] px-5 py-3.5">
                <span className={`neo-badge ${meta.badgeClass}`}>{meta.label}</span>
                {user && (
                    <div className="mt-2.5">
                        <p className="truncate text-sm font-bold text-[#111827]">
                            {user.name}
                        </p>
                        <p className="truncate font-mono-data text-[11px] text-slate-600">
                            {user.email}
                        </p>
                    </div>
                )}
            </div>

            <nav
                className="flex-1 space-y-1.5 overflow-y-auto p-4"
                aria-label={`${role} dashboard navigation`}
            >
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-2.5 text-sm font-semibold transition-all ${
                                active
                                    ? "border-[#111827] bg-[#facc15] text-[#111827] shadow-[3px_3px_0px_#111827]"
                                    : "border-transparent text-slate-700 hover:border-[#111827] hover:bg-[#f6f4ee] hover:text-[#111827]"
                            }`}
                        >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="space-y-2 border-t-[1.5px] border-[#111827] p-4">
                <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="neo-btn neo-btn-outline w-full justify-start py-2 text-xs"
                >
                    <Home className="h-4 w-4" />
                    Back to Storefront
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="neo-btn neo-btn-dark w-full justify-start py-2 text-xs"
                >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#f6f4ee]">
            {/* Desktop Fixed Sidebar */}
            <aside className="hidden w-64 shrink-0 border-r-[1.5px] border-[#111827] bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
                {sidebarNav}
            </aside>

            {/* Mobile Collapsible Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-[#111827]/50 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r-[1.5px] border-[#111827] bg-white">
                        {sidebarNav}
                    </aside>
                </div>
            )}

            {/* Main Content Column */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Sticky Top Bar */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b-[1.5px] border-[#111827] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="neo-btn neo-btn-outline p-2 lg:hidden"
                            aria-label="Open dashboard menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <span className={`neo-badge hidden sm:inline-flex ${meta.badgeClass}`}>
                            {meta.label}
                        </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/explore"
                            className="neo-btn neo-btn-outline py-1.5 text-xs"
                        >
                            Explore Store
                        </Link>
                        {user && (
                            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border-[1.5px] border-[#111827] bg-[#facc15] font-display text-xs font-bold text-[#111827]">
                                {user.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={user.image}
                                        alt={user.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    user.name.slice(0, 2).toUpperCase()
                                )}
                            </div>
                        )}
                    </div>
                </header>

                {/* Dynamic Dashboard Body */}
                <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
