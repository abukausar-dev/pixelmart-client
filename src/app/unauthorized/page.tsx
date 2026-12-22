"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function UnauthorizedPage() {
    return (
        <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
                <ShieldAlert className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                Access Restricted
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                You do not have permission to view this page, or your account access has
                been restricted by an administrator.
            </p>
            <div className="mt-6 flex items-center gap-3">
                <Link href="/" className={buttonVariants({ variant: "outline" })}>
                    Back to Home
                </Link>
                <Link
                    href="/explore"
                    className={cn(
                        buttonVariants(),
                        "bg-indigo-600 text-white hover:bg-indigo-700"
                    )}
                >
                    Explore Marketplace
                </Link>
            </div>
        </div>
    );
}