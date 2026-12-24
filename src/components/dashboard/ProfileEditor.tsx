"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Lock, Save } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";

interface UserProfileData {
    _id: string;
    name: string;
    email: string;
    image?: string;
    phone?: string;
    bio?: string;
    role: string;
    status: string;
    createdAt?: string;
}

export function ProfileEditor({
    badge = "Account Settings",
    title = "My Profile",
    subtitle = "Update your display name, avatar image, phone, and bio. Email, role, and account status are read-only.",
}: {
    badge?: string;
    title?: string;
    subtitle?: string;
}) {
    const [profile, setProfile] = useState<UserProfileData | null>(null);
    const [name, setName] = useState("");
    const [image, setImage] = useState("");
    const [phone, setPhone] = useState("");
    const [bio, setBio] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [saving, setSaving] = useState(false);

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
                setImage(data.data.display_url);
                toast.success("Photo uploaded to ImgBB! Click Save Profile to apply.");
            } else {
                toast.error("Failed to upload image. Try pasting a direct image URL.");
            }
        } catch {
            toast.error("Network error while uploading image to ImgBB.");
        } finally {
            setUploadingImage(false);
            e.target.value = "";
        }
    };

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<{ success: boolean; data: UserProfileData }>(
                    "/users/me",
                    { requireAuth: true }
                );
                if (!active) return;
                const u = res.data;
                setProfile(u);
                setName(u.name || "");
                setImage(u.image || "");
                setPhone(u.phone || "");
                setBio(u.bio || "");
            } catch (err) {
                if (active) {
                    toast.error(
                        err instanceof Error
                            ? err.message
                            : "Unable to load profile."
                    );
                }
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void load();
        return () => {
            active = false;
        };
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim().length < 2) {
            toast.error("Name must be at least 2 characters.");
            return;
        }
        setSaving(true);
        try {
            const res = await apiClient<{
                success: boolean;
                message: string;
                data: UserProfileData;
            }>("/users/me", {
                method: "PATCH",
                body: {
                    name: name.trim(),
                    image: image.trim(),
                    phone: phone.trim(),
                    bio: bio.trim(),
                },
                requireAuth: true,
            });
            setProfile(res.data);
            toast.success(res.message || "Profile updated successfully.");
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <DashboardHeader badge={badge} title={title} subtitle={subtitle} />

            {isLoading ? (
                <div className="neo-card h-80 animate-pulse bg-white" />
            ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Left: Read-Only Account Identity Card */}
                    <div className="lg:col-span-4">
                        <div className="neo-card bg-white p-6 text-center">
                            <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-[#111827] bg-[#facc15] font-display text-2xl font-bold text-[#111827] shadow-[4px_4px_0px_#111827]">
                                {image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={image}
                                        alt={name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    (name || "PM").slice(0, 2).toUpperCase()
                                )}
                            </div>
                            <h2 className="mt-4 font-display text-xl font-bold text-[#111827]">
                                {name || profile?.name}
                            </h2>
                            <p className="mt-0.5 font-mono-data text-xs text-slate-600">
                                {profile?.email}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                                <span className="neo-badge bg-[#f6f4ee] text-[#111827]">
                                    Role: {profile?.role || "buyer"}
                                </span>
                                <StatusBadge status={profile?.status || "active"} />
                            </div>

                            <div className="mt-5 rounded-xl border border-[#111827]/20 bg-[#f6f4ee] p-3 text-left text-xs text-slate-600">
                                <p className="inline-flex items-center gap-1 font-mono-data font-bold uppercase text-[#111827]">
                                    <Lock className="h-3 w-3" />
                                    Read-Only Fields
                                </p>
                                <p className="mt-1">
                                    Email, Role, and Account Status are managed by
                                    PixelMart security policies and cannot be edited
                                    directly.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Editable Fields Form */}
                    <div className="lg:col-span-8">
                        <form
                            onSubmit={handleSave}
                            className="neo-card space-y-5 bg-white p-6 sm:p-8"
                        >
                            <div>
                                <label
                                    htmlFor="profile-name"
                                    className="mb-1.5 block text-sm font-bold text-[#111827]"
                                >
                                    Full Name *
                                </label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    required
                                    minLength={2}
                                    maxLength={80}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="neo-input"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-image"
                                    className="mb-1.5 block text-sm font-bold text-[#111827]"
                                >
                                    Profile Photo (Upload via ImgBB or Direct URL)
                                </label>
                                <div className="flex flex-col gap-2.5 sm:flex-row">
                                    <input
                                        id="profile-image"
                                        type="url"
                                        value={image}
                                        onChange={(e) => setImage(e.target.value)}
                                        placeholder="https://i.ibb.co/... or direct image URL"
                                        className="neo-input flex-1"
                                    />
                                    <label className="neo-btn neo-btn-yellow shrink-0 cursor-pointer py-2 text-xs">
                                        {uploadingImage ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Uploading...
                                            </>
                                        ) : (
                                            <>
                                                <ImagePlus className="h-4 w-4" />
                                                Upload Photo
                                            </>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            disabled={uploadingImage}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-phone"
                                    className="mb-1.5 block text-sm font-bold text-[#111827]"
                                >
                                    Phone Number
                                </label>
                                <input
                                    id="profile-phone"
                                    type="text"
                                    maxLength={30}
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+88017..."
                                    className="neo-input"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-bio"
                                    className="mb-1.5 block text-sm font-bold text-[#111827]"
                                >
                                    Short Bio
                                </label>
                                <textarea
                                    id="profile-bio"
                                    rows={4}
                                    maxLength={500}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    placeholder="Tell the community about your work..."
                                    className="neo-input h-auto min-h-[100px] py-2.5"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="neo-btn neo-btn-primary px-6 py-3"
                            >
                                <Save className="h-4 w-4" />
                                {saving ? "Saving Changes..." : "Save Profile"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
