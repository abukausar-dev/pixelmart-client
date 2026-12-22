"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { SessionUser } from "@/types/user";
import { Loader2 } from "lucide-react";

export default function DashboardRedirectPage() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (isPending) return;

        const user = session?.user as SessionUser | undefined;
        if (!user) {
            router.replace("/login");
            return;
        }

        if (user.status === "blocked") {
            router.replace("/unauthorized");
            return;
        }

        const role = user.role || "buyer";
        router.replace(`/dashboard/${role}`);
    }, [isPending, session, router]);

    return (
        <div className="flex min-h-[75vh] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="text-sm font-medium text-slate-500">
                Routing to your workspace...
            </p>
        </div>
    );
}