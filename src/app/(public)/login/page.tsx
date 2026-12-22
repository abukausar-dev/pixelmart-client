"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { authClient, signIn } from "@/lib/auth-client";
import { SessionUser } from "@/types/user";
import { CINEMATIC_EASE } from "@/components/motion/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Reads and validates relative callbackUrl directly on user action
 * without triggering extra React renders or Next.js Suspense warnings.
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

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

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

            // Fetch updated session to determine exact user role & blocked status
            const sessionRes = await authClient.getSession();
            const user = sessionRes.data?.user as SessionUser | undefined;

            if (user?.status === "blocked") {
                toast.error("Your account has been blocked by an administrator.");
                router.replace("/unauthorized");
                return;
            }

            toast.success(`Welcome back${user?.name ? `, ${user.name}` : ""}!`);

            const safeCallback = getSafeCallbackUrl();
            if (safeCallback) {
                router.replace(safeCallback);
            } else {
                const role = user?.role || "buyer";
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
            const safeCallback = getSafeCallbackUrl();
            await signIn.social({
                provider: "google",
                callbackURL: safeCallback || "/dashboard",
            });
        } catch {
            toast.error("Google sign-in failed to initialize.");
        }
    };

    return (
        <div className="relative flex min-h-[85vh] items-center justify-center overflow-hidden px-4 py-12">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
                className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/95 p-8 shadow-xl shadow-slate-900/5 backdrop-blur"
            >
                <div className="mb-6 text-center">
                    <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                        Secure Member Sign In
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Welcome back to PixelMart
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Access your downloads, creator studio, or marketplace controls.
                    </p>
                </div>

                {formError && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                        {formError}
                    </div>
                )}

                <form onSubmit={handleEmailLogin} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Email Address
                        </label>
                        <Input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Password
                        </label>
                        <div className="relative">
                            <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="pr-10"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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

                    <Button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-indigo-600 font-semibold text-white hover:bg-indigo-700"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Signing In...
                            </>
                        ) : (
                            <>
                                <LogIn className="mr-2 h-4 w-4" />
                                Sign In
                            </>
                        )}
                    </Button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-xs font-medium uppercase text-slate-400">
                        Or continue with
                    </span>
                    <div className="h-px flex-1 bg-slate-200" />
                </div>

                <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleLogin}
                    className="w-full border-slate-200 font-medium text-slate-700 hover:bg-slate-50"
                >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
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
                    Continue with Google
                </Button>

                <p className="mt-6 text-center text-sm text-slate-600">
                    New to PixelMart?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                    >
                        Create an account
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}