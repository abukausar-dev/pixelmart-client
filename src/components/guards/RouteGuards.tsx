"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { SessionUser, UserRole } from "@/types/user";
import { Loader2 } from "lucide-react";

interface AuthGuardProps {
    children: React.ReactNode;
}

/**
 * Protects private routes while remaining 100% reload-safe.
 * Never redirects while BetterAuth session is still hydrating (`isPending === true`).
 */
export function AuthGuard({ children }: AuthGuardProps) {
    const { data: session, isPending } = useSession();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!isPending && !session?.user) {
            const search = typeof window !== "undefined" ? window.location.search : "";
            const callbackUrl = encodeURIComponent(`${pathname}${search}`);
            router.replace(`/login?callbackUrl=${callbackUrl}`);
        }
    }, [isPending, session, router, pathname]);

    // Show clean full-screen loader during session hydration on reload
    if (isPending) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                <p className="text-sm font-medium text-slate-500">
                    Verifying your session...
                </p>
            </div>
        );
    }

    // Prevent flash of protected UI while redirecting unauthenticated users
    if (!session?.user) {
        return null;
    }

    return <>{children}</>;
}

interface RoleGuardProps {
    children: React.ReactNode;
    allowedRoles: UserRole[];
}

/**
 * Enforces Role-Based Access Control (RBAC) and blocks suspended accounts on the UI.
 * Wraps AuthGuard so unauthenticated visitors redirect cleanly to /login?callbackUrl=...
 */
export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
    return (
        <AuthGuard>
            <RoleCheckInner allowedRoles={allowedRoles}>{children}</RoleCheckInner>
        </AuthGuard>
    );
}

function RoleCheckInner({ children, allowedRoles }: RoleGuardProps) {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    const user = session?.user as SessionUser | undefined;
    const userRole: UserRole = user?.role || "buyer";
    const isBlocked = user?.status === "blocked";
    const allowedKey = allowedRoles.join(",");

    useEffect(() => {
        if (!isPending && user) {
            if (isBlocked || !allowedKey.split(",").includes(userRole)) {
                router.replace("/unauthorized");
            }
        }
    }, [isPending, user, isBlocked, userRole, allowedKey, router]);

    if (isPending) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                <p className="text-sm font-medium text-slate-500">
                    Checking workspace permissions...
                </p>
            </div>
        );
    }

    if (!user || isBlocked || !allowedRoles.includes(userRole)) {
        return null;
    }

    return <>{children}</>;
}