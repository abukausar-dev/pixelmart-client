"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    CheckCircle2,
    Circle,
    Eye,
    EyeOff,
    ImagePlus,
    Loader2,
    UserPlus,
} from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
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

    // Password strength rules (Assignment Specification)
    const hasMinLength = password.length >= 6;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const isPasswordValid = hasMinLength && hasUppercase && hasLowercase;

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
            const origin =
                typeof window !== "undefined" ? window.location.origin : "";
            await signIn.social({
                provider: "google",
                callbackURL: `${origin}/dashboard`,
            });
        } catch {
            toast.error("Google sign-in could not be initiated.");
        }
    };

    return (
        <AuthCardShell
            badge="JOIN PIXELMART"
            title="Create your account"
            subtitle="Discover premium digital assets or apply to become a creator."
        >
            {formError && (
                <div className="mb-4 rounded-xl border-[1.5px] border-[#111827] bg-[#ff6b6b]/15 px-3.5 py-2.5 text-xs font-semibold text-red-900">
                    {formError}
                </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
                {/* Full Name */}
                <div>
                    <label className="font-mono-data mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Full Name *
                    </label>
                    <input
                        type="text"
                        placeholder="Md Abu Kausar"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="neo-input"
                        required
                    />
                </div>

                {/* Email Address */}
                <div>
                    <label className="font-mono-data mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Email Address *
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

                {/* Profile Photo (Direct URL or ImgBB Upload) */}
                <div>
                    <label className="font-mono-data mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Profile Photo (URL or Upload)
                    </label>
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                        <input
                            type="url"
                            placeholder="https://example.com/avatar.png"
                            value={photoUrl}
                            onChange={(e) => setPhotoUrl(e.target.value)}
                            className="neo-input min-w-0 flex-1"
                        />
                        <label className="neo-btn neo-btn-outline h-11 shrink-0 justify-center px-3.5 text-xs">
                            {uploadingImage ? (
                                <Loader2 className="h-4 w-4 animate-spin text-[#4f46e5]" />
                            ) : (
                                <ImagePlus className="h-4 w-4 text-[#4f46e5]" />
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
                        <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-2">
                            <Image
                                src={photoUrl}
                                alt="Avatar preview"
                                className="h-9 w-9 shrink-0 rounded-full border border-[#111827] object-cover"
                            />
                            <span className="truncate text-xs font-medium text-slate-600">
                                Live profile photo preview
                            </span>
                        </div>
                    )}
                </div>

                {/* Password */}
                <div>
                    <label className="font-mono-data mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Password *
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Create a strong password"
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

                    {/* Real-time Password Checklist */}
                    <div className="mt-2.5 space-y-1.5 rounded-xl border-[1.5px] border-[#111827]/20 bg-[#f6f4ee] p-3 text-xs">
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

                <button
                    type="submit"
                    disabled={submitting || uploadingImage}
                    className="neo-btn neo-btn-primary w-full py-2.5"
                >
                    {submitting ? (
                        <>
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                            <span>Creating Account...</span>
                        </>
                    ) : (
                        <>
                            <UserPlus className="h-4 w-4 shrink-0" />
                            <span>Create Buyer Account</span>
                        </>
                    )}
                </button>
            </form>

            <div className="my-5 flex items-center gap-3">
                <div className="h-[1.5px] flex-1 bg-slate-200" />
                <span className="font-mono-data text-[11px] font-bold uppercase text-slate-400">
                    Or continue with
                </span>
                <div className="h-[1.5px] flex-1 bg-slate-200" />
            </div>

            <button
                type="button"
                onClick={handleGoogleSignup}
                className="neo-btn neo-btn-outline w-full py-2.5"
            >
                <GoogleIcon />
                <span>Continue with Google</span>
            </button>

            <p className="mt-6 text-center text-sm text-slate-600">
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="font-bold text-[#4f46e5] underline-offset-4 hover:underline"
                >
                    Sign in
                </Link>
            </p>
        </AuthCardShell>
    );
}

function PasswordRule({ met, label }: { met: boolean; label: string }) {
    return (
        <div
            className={`flex items-center gap-2 ${met ? "font-semibold text-emerald-700" : "text-slate-600"
                }`}
        >
            {met ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
                <Circle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            )}
            <span>{label}</span>
        </div>
    );
}

function GoogleIcon() {
    return (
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
    );
}