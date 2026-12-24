"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Save, ShieldAlert } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import type { Category, Product } from "@/types/marketplace";

const FILE_TYPES = ["ZIP", "FIG", "PDF", "TSX", "SVG", "PSD"];

interface ProductFormProps {
    initialProduct?: Product | null;
    onSuccess: (product: Product) => void;
    onCancel?: () => void;
}

export function ProductForm({
    initialProduct = null,
    onSuccess,
    onCancel,
}: ProductFormProps) {
    const isEdit = Boolean(initialProduct);

    const [categories, setCategories] = useState<Category[]>([]);
    const [title, setTitle] = useState(initialProduct?.title || "");
    const [categoryId, setCategoryId] = useState(initialProduct?.categoryId || "");
    const [shortDescription, setShortDescription] = useState(
        initialProduct?.shortDescription || ""
    );
    const [fullDescription, setFullDescription] = useState(
        initialProduct?.fullDescription || ""
    );
    const [thumbnail, setThumbnail] = useState(initialProduct?.thumbnail || "");
    const [previewImagesText, setPreviewImagesText] = useState(
        (initialProduct?.previewImages || []).join("\n")
    );
    const [privateFileKey, setPrivateFileKey] = useState("");
    const [price, setPrice] = useState(
        initialProduct?.price !== undefined ? String(initialProduct.price) : ""
    );
    const [discountPrice, setDiscountPrice] = useState(
        initialProduct?.discountPrice ? String(initialProduct.discountPrice) : ""
    );
    const [tagsText, setTagsText] = useState(
        (initialProduct?.tags || []).join(", ")
    );
    const [fileType, setFileType] = useState(initialProduct?.fileType || "ZIP");
    const [fileSize, setFileSize] = useState(initialProduct?.fileSize || "");
    const [version, setVersion] = useState(initialProduct?.version || "1.0.0");
    const [updateNote, setUpdateNote] = useState("");

    const [uploadingThumb, setUploadingThumb] = useState(false);
    const [uploadingPreview, setUploadingPreview] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;
        const loadCategories = async () => {
            try {
                const res = await apiClient<{ success: boolean; data: Category[] }>(
                    "/categories"
                );
                if (!active) return;
                const list = res.data || [];
                setCategories(list);
                if (!initialProduct?.categoryId && list[0]?._id) {
                    setCategoryId(list[0]._id);
                }
            } catch {
                // Non-blocking
            }
        };
        void loadCategories();
        return () => {
            active = false;
        };
    }, [initialProduct?.categoryId]);

    const uploadToImgBB = async (file: File): Promise<string | null> => {
        const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
        if (!imgbbKey) {
            toast.error("ImgBB API key not configured. Paste a direct image URL.");
            return null;
        }
        const formData = new FormData();
        formData.append("image", file);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`, {
            method: "POST",
            body: formData,
        });
        const data = await res.json();
        if (data?.success && data?.data?.display_url) {
            return String(data.data.display_url);
        }
        toast.error("ImgBB upload failed. Try pasting a direct image URL.");
        return null;
    };

    const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setUploadingThumb(true);
            const url = await uploadToImgBB(file);
            if (url) {
                setThumbnail(url);
                toast.success("Thumbnail uploaded!");
            }
        } catch {
            toast.error("Network error uploading thumbnail.");
        } finally {
            setUploadingThumb(false);
            e.target.value = "";
        }
    };

    const handlePreviewUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setUploadingPreview(true);
            const url = await uploadToImgBB(file);
            if (url) {
                setPreviewImagesText((prev) => (prev.trim() ? `${prev.trim()}\n${url}` : url));
                toast.success("Preview image added!");
            }
        } catch {
            toast.error("Network error uploading preview image.");
        } finally {
            setUploadingPreview(false);
            e.target.value = "";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const numericPrice = Number(price);
        const numericDiscount = discountPrice.trim() ? Number(discountPrice) : null;

        if (!title.trim() || !categoryId || !shortDescription.trim() || !thumbnail.trim()) {
            toast.error("Please fill in all required product fields.");
            return;
        }

        if (!isEdit && !privateFileKey.trim()) {
            toast.error("Digital product file key / private download URL is required.");
            return;
        }

        if (Number.isNaN(numericPrice) || numericPrice <= 0) {
            toast.error("Regular price must be greater than $0.");
            return;
        }

        if (
            numericDiscount !== null &&
            (Number.isNaN(numericDiscount) || numericDiscount <= 0 || numericDiscount >= numericPrice)
        ) {
            toast.error("Discount price must be greater than $0 and less than regular price.");
            return;
        }

        const previewImages = previewImagesText
            .split(/[\n,]+/)
            .map((u) => u.trim())
            .filter(Boolean);

        const tags = tagsText
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean);

        const payload: Record<string, unknown> = {
            title: title.trim(),
            categoryId,
            shortDescription: shortDescription.trim(),
            fullDescription: fullDescription.trim() || shortDescription.trim(),
            thumbnail: thumbnail.trim(),
            previewImages,
            price: numericPrice,
            discountPrice: numericDiscount,
            tags,
            fileType: fileType.toUpperCase(),
            fileSize: fileSize.trim() || "10 MB",
            version: version.trim() || "1.0.0",
        };

        if (privateFileKey.trim()) {
            payload.privateFileKey = privateFileKey.trim();
        }
        if (updateNote.trim()) {
            payload.updateNote = updateNote.trim();
        }

        setSubmitting(true);
        try {
            const res = await apiClient<{
                success: boolean;
                message: string;
                data: Product;
            }>(isEdit ? `/products/${initialProduct!._id}` : "/products", {
                method: isEdit ? "PATCH" : "POST",
                body: payload,
                requireAuth: true,
            });
            toast.success(
                res.message ||
                    (isEdit
                        ? "Product updated successfully!"
                        : "Product submitted for admin review!")
            );
            onSuccess(res.data);
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to save product."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-start gap-2.5 rounded-xl border-[1.5px] border-[#111827] bg-[#facc15]/30 p-3.5 text-xs text-[#111827]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                    {isEdit
                        ? "Critical changes (title, price, file key, or descriptions) automatically reset approved listings to pending status for Admin re-review."
                        : "All newly submitted products are saved with pending status until approved by a PixelMart Administrator."}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                        Product Name *
                    </label>
                    <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Prism Dashboard UI Kit"
                        className="neo-input"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                        Category *
                    </label>
                    <select
                        required
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="neo-input"
                    >
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                    Short Description *
                </label>
                <input
                    type="text"
                    required
                    maxLength={200}
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Concise 1-2 sentence value proposition shown on product cards"
                    className="neo-input"
                />
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                    Full Description *
                </label>
                <textarea
                    rows={4}
                    required
                    value={fullDescription}
                    onChange={(e) => setFullDescription(e.target.value)}
                    placeholder="Detailed breakdown of included screens, components, tech stack, and license..."
                    className="neo-input h-auto min-h-[110px] py-2.5"
                />
            </div>

            {/* Thumbnail URL + ImgBB Upload */}
            <div>
                <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                    Thumbnail Image * (Upload via ImgBB or Direct URL)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                        type="url"
                        required
                        value={thumbnail}
                        onChange={(e) => setThumbnail(e.target.value)}
                        placeholder="https://i.ibb.co/... or https://images.unsplash.com/..."
                        className="neo-input flex-1"
                    />
                    <label className="neo-btn neo-btn-yellow shrink-0 cursor-pointer py-2 text-xs">
                        {uploadingThumb ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <ImagePlus className="h-4 w-4" />
                        )}
                        Upload Thumbnail
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleThumbUpload}
                            disabled={uploadingThumb}
                            className="hidden"
                        />
                    </label>
                </div>
            </div>

            {/* Preview Images */}
            <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label className="text-sm font-bold text-[#111827]">
                        Preview Gallery Images (One URL per line)
                    </label>
                    <label className="cursor-pointer font-mono-data text-xs font-bold uppercase text-[#4f46e5] hover:underline">
                        {uploadingPreview ? "Uploading..." : "+ Upload Preview Image"}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePreviewUpload}
                            disabled={uploadingPreview}
                            className="hidden"
                        />
                    </label>
                </div>
                <textarea
                    rows={2}
                    value={previewImagesText}
                    onChange={(e) => setPreviewImagesText(e.target.value)}
                    placeholder="https://i.ibb.co/preview-1.png"
                    className="neo-input h-auto min-h-[70px] py-2 font-mono-data text-xs"
                />
            </div>

            {/* Private Digital File Storage Key */}
            <div>
                <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                    Digital Product File (Private Storage Key / Protected Link){" "}
                    {isEdit ? "(Leave blank to keep existing)" : "*"}
                </label>
                <input
                    type="text"
                    required={!isEdit}
                    value={privateFileKey}
                    onChange={(e) => setPrivateFileKey(e.target.value)}
                    placeholder="private/assets/prism-ui-kit-v1.zip or secure cloud link"
                    className="neo-input font-mono-data text-xs"
                />
            </div>

            {/* Pricing, Format & Size */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-[#111827]">
                        Regular Price ($) *
                    </label>
                    <input
                        type="number"
                        min={1}
                        step="0.01"
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="49"
                        className="neo-input"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-[#111827]">
                        Discount Price ($)
                    </label>
                    <input
                        type="number"
                        min={1}
                        step="0.01"
                        value={discountPrice}
                        onChange={(e) => setDiscountPrice(e.target.value)}
                        placeholder="Optional"
                        className="neo-input"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-[#111827]">
                        File Type *
                    </label>
                    <select
                        value={fileType}
                        onChange={(e) => setFileType(e.target.value)}
                        className="neo-input font-mono-data"
                    >
                        {FILE_TYPES.map((ft) => (
                            <option key={ft} value={ft}>
                                {ft}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-[#111827]">
                        File Size *
                    </label>
                    <input
                        type="text"
                        required
                        value={fileSize}
                        onChange={(e) => setFileSize(e.target.value)}
                        placeholder="24 MB"
                        className="neo-input"
                    />
                </div>
            </div>

            {/* Tags & Version */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                        Tags (comma-separated)
                    </label>
                    <input
                        type="text"
                        value={tagsText}
                        onChange={(e) => setTagsText(e.target.value)}
                        placeholder="figma, saas, nextjs, tailwind"
                        className="neo-input"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                        Version
                    </label>
                    <input
                        type="text"
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        placeholder="1.0.0"
                        className="neo-input font-mono-data"
                    />
                </div>
            </div>

            {isEdit && (
                <div>
                    <label className="mb-1.5 block text-sm font-bold text-[#111827]">
                        Release / Update Note (Notifies Buyers in Downloads)
                    </label>
                    <input
                        type="text"
                        value={updateNote}
                        onChange={(e) => setUpdateNote(e.target.value)}
                        placeholder="e.g. Added dark mode variables and Next.js 16 compatibility"
                        className="neo-input"
                    />
                </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                    type="submit"
                    disabled={submitting}
                    className="neo-btn neo-btn-primary px-6 py-3"
                >
                    <Save className="h-4 w-4" />
                    {submitting
                        ? "Saving..."
                        : isEdit
                        ? "Update Product"
                        : "Submit Product for Review"}
                </button>
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="neo-btn neo-btn-outline px-5 py-3"
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}
