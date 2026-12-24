"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck, Sparkles, Store, User } from "lucide-react";
import { authClient, signIn, useSession } from "@/lib/auth-client";
import { SessionUser } from "@/types/user";
import { AuthCardShell } from "@/components/auth/AuthCardShell";

const DEMO_ACCOUNTS = [
    {
        role: "Buyer",
        email: "buyer.alex@pixelmart.dev",
        password: "Buyer@1234",
        accent: "bg-[#2dd4bf]",
        icon: User,
    },
    {
        role: "Seller",
        email: "studio.nova@pixelmart.dev",
        password: "Seller@1234",
        accent: "bg-[#facc15]",
        icon: Store,
    },
    {
        role: "Admin",
        email: "admin@pixelmart.dev",
        password: "Admin@1234",
        accent: "bg-[#a78bfa]",
        icon: ShieldCheck,
    },
] as const;

/**
 * Reads and validates relative callbackUrl directly on user action
 * without triggering React 19 cascading renders or open-redirect vulnerabilities.
 */
function getSafeCallbackUrl(): string | null {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window.location.search);
    const cb = params.get("callbackUrl");

    if (
        cb &&
        cb.startsWith("/") &&
        !cb.startsWith("//") &&
        !cb.startsWith("/login") &&
        !cb.startsWith("/register")
    ) {
        return cb;
    }
    return null;
}

export default function LoginPage() {
    const router = useRouter();
    const { data: existingSession, isPending: sessionPending } = useSession();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    // If user already has an active session (e.g., after OAuth), route to their dashboard
    useEffect(() => {
        if (sessionPending) return;
        const user = existingSession?.user as SessionUser | undefined;
        if (!user) return;
        if (user.status === "blocked") {
            router.replace("/unauthorized");
            return;
        }
        const role = user.role || "buyer";
        router.replace(`/dashboard/${role}`);
    }, [sessionPending, existingSession, router]);

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!email.trim() || !password) {
            const msg = "Please enter both your email and password.";
            setFormError(msg);
            toast.error(msg);
            return;
        }

        try {
            setSubmitting(true);

            const { error } = await signIn.email({
                email: email.trim().toLowerCase(),
                password,
            });

            if (error) {
                const msg = error.message || "Invalid email or password.";
                setFormError(msg);
                toast.error(msg);
                return;
            }

            const sessionRes = await authClient.getSession();
            const user = sessionRes.data?.user as SessionUser | undefined;

            if (user?.status === "blocked") {
                toast.error("Your account has been blocked by an administrator.");
                router.replace("/unauthorized");
                return;
            }

            toast.success(`Welcome back${user?.name ? `, ${user.name}` : ""}!`);

            const role = user?.role || "buyer";
            const safeCallback = getSafeCallbackUrl();
            const isCrossRoleDashboard =
                safeCallback &&
                safeCallback.startsWith("/dashboard/") &&
                !safeCallback.startsWith(`/dashboard/${role}`);

            if (safeCallback && !isCrossRoleDashboard) {
                router.replace(safeCallback);
            } else {
                router.replace(`/dashboard/${role}`);
            }
        } catch {
            const msg = "Unable to sign in right now. Please try again.";
            setFormError(msg);
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            const origin =
                typeof window !== "undefined" ? window.location.origin : "";
            await signIn.social({
                provider: "google",
                callbackURL: `${origin}/dashboard`,
            });
        } catch {
            toast.error("Google sign-in failed to initialize.");
        }
    };

    const handleDemoFill = (demo: (typeof DEMO_ACCOUNTS)[number]) => {
        setFormError(null);
        setEmail(demo.email);
        setPassword(demo.password);
        toast.info(`${demo.role} demo credentials filled — click Sign In!`);
    };

    return (
        <AuthCardShell
            badge="SECURE SIGN IN"
            title="Welcome back to PixelMart"
            subtitle="Access your downloads, creator studio, or marketplace controls."
        >
            {formError && (
                <div className="mb-4 rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]/15 px-3.5 py-2.5 text-xs font-semibold text-red-900">
                    {formError}
                </div>
            )}

            <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                    <label className="font-mono-data mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Email Address
                    </label>
                    <input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="neo-input"
                        required
                    />
                </div>

                <div>
                    <label className="font-mono-data mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Password
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="neo-input pr-10"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#111827]"
                            aria-label="Toggle password visibility"
                        >
                            {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="neo-btn neo-btn-primary w-full py-2.5"
                >
                    {submitting ? (
                        <>
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                            <span>Signing In...</span>
                        </>
                    ) : (
                        <>
                            <LogIn className="h-4 w-4 shrink-0" />
                            <span>Sign In</span>
                        </>
                    )}
                </button>
            </form>

            {/* One-Click Demo Credentials Box (Portfolio & Evaluator Ready) */}
            <div className="mt-5 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-3.5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="font-mono-data inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#111827]">
                        <Sparkles className="h-3.5 w-3.5 text-[#4f46e5]" />
                        One-Click Demo Access
                    </span>
                    <span className="font-mono-data text-[10px] text-slate-500">
                        Auto-fills form
                    </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {DEMO_ACCOUNTS.map((demo) => {
                        const Icon = demo.icon;
                        const isSelected = email === demo.email;
                        return (
                            <button
                                key={demo.role}
                                type="button"
                                onClick={() => handleDemoFill(demo)}
                                className={`flex flex-col items-center justify-center gap-1 rounded-lg border-[1.5px] border-[#111827] px-2 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 ${
                                    isSelected
                                        ? `${demo.accent} text-[#111827] shadow-[2px_2px_0px_#111827]`
                                        : "bg-white text-[#111827] hover:bg-slate-50"
                                }`}
                            >
                                <span
                                    className={`flex h-6 w-6 items-center justify-center rounded-md border border-[#111827] ${demo.accent} text-[#111827]`}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                </span>
                                <span className="font-mono-data text-[11px]">
                                    {demo.role}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="my-5 flex items-center gap-3">
                <div className="h-[1.5px] flex-1 bg-slate-200" />
                <span className="font-mono-data text-[11px] font-bold uppercase text-slate-400">
                    Or continue with
                </span>
                <div className="h-[1.5px] flex-1 bg-slate-200" />
            </div>

            <button
                type="button"
                onClick={handleGoogleLogin}
                className="neo-btn neo-btn-outline w-full py-2.5"
            >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                </svg>
                <span>Continue with Google</span>
            </button>

            <p className="mt-6 text-center text-sm text-slate-600">
                New to PixelMart?{" "}
                <Link
                    href="/register"
                    className="font-bold text-[#4f46e5] underline-offset-4 hover:underline"
                >
                    Create an account
                </Link>
            </p>
        </AuthCardShell>
    );
}