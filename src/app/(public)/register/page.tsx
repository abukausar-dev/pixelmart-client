"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
    CheckCircle2,
    Circle,
    Eye,
    EyeOff,
    ImagePlus,
    Loader2,
    Sparkles,
    UserPlus,
} from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { CINEMATIC_EASE } from "@/components/motion/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";

export default function RegisterPage() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [photoUrl, setPhotoUrl] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [uploadingImage, setUploadingImage] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    // Real-time password strength checks (Assignment Rules)
    const hasMinLength = password.length >= 6;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const isPasswordValid = hasMinLength && hasUppercase && hasLowercase;

    // Optional ImgBB file upload handler
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
        if (!imgbbKey) {
            toast.error(
                "ImgBB API key is not configured. Please paste a direct image URL instead."
            );
            return;
        }

        try {
            setUploadingImage(true);
            const formData = new FormData();
            formData.append("image", file);

            const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`, {
                method: "POST",
                body: formData,
            });
            const data = await res.json();

            if (data?.success && data?.data?.display_url) {
                setPhotoUrl(data.data.display_url);
                toast.success("Profile photo uploaded successfully!");
            } else {
                toast.error("Failed to upload image. Try pasting a direct image link.");
            }
        } catch {
            toast.error("Network error while uploading image.");
        } finally {
            setUploadingImage(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!name.trim() || !email.trim() || !password) {
            const msg = "Please fill in all required fields.";
            setFormError(msg);
            toast.error(msg);
            return;
        }

        if (!isPasswordValid) {
            const msg =
                "Password must be at least 6 characters and include both uppercase and lowercase letters.";
            setFormError(msg);
            toast.error(msg);
            return;
        }

        try {
            setSubmitting(true);

            const { error } = await signUp.email({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                image:
                    photoUrl.trim() ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        name.trim()
                    )}&background=4F46E5&color=fff`,
            });

            if (error) {
                const msg = error.message || "Registration failed. Please try again.";
                setFormError(msg);
                toast.error(msg);
                return;
            }

            toast.success("Account created! Welcome to PixelMart.");
            router.replace("/dashboard/buyer");
        } catch {
            const msg = "Something went wrong during registration.";
            setFormError(msg);
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogleSignup = async () => {
        try {
            await signIn.social({
                provider: "google",
                callbackURL: "/dashboard",
            });
        } catch {
            toast.error("Google sign-in could not be initiated.");
        }
    };

    return (
        <div className="relative flex min-h-[85vh] items-center justify-center overflow-hidden px-4 py-12">
            {/* Subtle Ambient Background Glow */}
            <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
                className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/95 p-8 shadow-xl shadow-slate-900/5 backdrop-blur"
            >
                <div className="mb-6 text-center">
                    <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                        <Sparkles className="h-3.5 w-3.5" />
                        Join PixelMart Marketplace
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Create your account
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Discover premium digital assets or apply to become a creator.
                    </p>
                </div>

                {formError && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                        {formError}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                    {/* Full Name */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Full Name *
                        </label>
                        <Input
                            type="text"
                            placeholder="Md Abu Kausar"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Email Address *
                        </label>
                        <Input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {/* Profile Photo (Direct URL or ImgBB Upload) */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Profile Photo (URL or Upload)
                        </label>
                        <div className="flex items-center gap-2">
                            <Input
                                type="url"
                                placeholder="https://example.com/avatar.png"
                                value={photoUrl}
                                onChange={(e) => setPhotoUrl(e.target.value)}
                            />
                            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100">
                                {uploadingImage ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                                ) : (
                                    <ImagePlus className="h-4 w-4 text-indigo-600" />
                                )}
                                <span>Upload</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    disabled={uploadingImage}
                                    className="hidden"
                                />
                            </label>
                        </div>
                        {photoUrl && (
                            <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2">
                                <Image
                                    src={photoUrl}
                                    alt="Avatar preview"
                                    className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200"
                                />
                                <span className="truncate text-xs text-slate-500">
                                    Live profile photo preview
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Password *
                        </label>
                        <div className="relative">
                            <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="Create a strong password"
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

                        {/* Live Password Requirement Checklist */}
                        <div className="mt-2.5 space-y-1 rounded-lg bg-slate-50 p-2.5 text-xs">
                            <PasswordRule met={hasMinLength} label="At least 6 characters" />
                            <PasswordRule
                                met={hasUppercase}
                                label="At least one uppercase letter (A-Z)"
                            />
                            <PasswordRule
                                met={hasLowercase}
                                label="At least one lowercase letter (a-z)"
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={submitting || uploadingImage}
                        className="w-full bg-indigo-600 font-semibold text-white hover:bg-indigo-700"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Creating Account...
                            </>
                        ) : (
                            <>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Create Buyer Account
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
                    onClick={handleGoogleSignup}
                    className="w-full border-slate-200 font-medium text-slate-700 hover:bg-slate-50"
                >
                    <GoogleIcon />
                    Continue with Google
                </Button>

                <p className="mt-6 text-center text-sm text-slate-600">
                    Already have an account?{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}

function PasswordRule({ met, label }: { met: boolean; label: string }) {
    return (
        <div
            className={`flex items-center gap-1.5 ${met ? "font-medium text-emerald-600" : "text-slate-500"
                }`}
        >
            {met ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
                <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300" />
            )}
            <span>{label}</span>
        </div>
    );
}

function GoogleIcon() {
    return (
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
    );
}