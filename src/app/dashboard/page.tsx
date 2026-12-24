"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { SessionUser } from "@/types/user";
import { Loader2 } from "lucide-react";

export default function DashboardRedirectPage() {
    const router = useRouter();

    useEffect(() => {
        let active = true;

        const resolveSession = async () => {
            try {
                // Force a fresh session read (critical right after Google OAuth callback)
                const res = await authClient.getSession({
                    fetchOptions: { cache: "no-store" },
                });
                if (!active) return;

                const user = res.data?.user as SessionUser | undefined;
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
            } catch {
                if (active) router.replace("/login");
            }
        };

        void resolveSession();
        return () => {
            active = false;
        };
    }, [router]);

    return (
        <div className="flex min-h-[75vh] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="text-sm font-medium text-slate-500">
                Routing to your workspace...
            </p>
        </div>
    );
}
