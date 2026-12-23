"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface SearchBarProps {
    initialValue?: string;
    placeholder?: string;
    onSearch?: (query: string) => void;
    redirectOnSubmit?: boolean;
    buttonLabel?: string;
    size?: "md" | "lg";
    className?: string;
}

export function SearchBar({
    initialValue = "",
    placeholder = "Search UI kits, templates, icons, code packages...",
    onSearch,
    redirectOnSubmit = true,
    buttonLabel = "Search",
    size = "md",
    className = "",
}: SearchBarProps) {
    const router = useRouter();
    const [query, setQuery] = useState(initialValue);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmed = query.trim();

        if (onSearch) {
            onSearch(trimmed);
            return;
        }

        if (redirectOnSubmit) {
            const target = trimmed
                ? `/explore?q=${encodeURIComponent(trimmed)}`
                : "/explore";
            router.push(target);
        }
    };

    const handleClear = () => {
        setQuery("");
        if (onSearch) {
            onSearch("");
        }
    };

    const isLarge = size === "lg";

    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            className={`flex w-full items-stretch gap-2 ${className}`}
        >
            <div className="relative flex-1 min-w-0">
                <Search
                    className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 ${
                        isLarge ? "h-5 w-5" : "h-4 w-4"
                    }`}
                    aria-hidden="true"
                />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={placeholder}
                    aria-label="Search digital products"
                    className={`neo-input w-full pl-10 pr-9 ${
                        isLarge ? "h-12 text-base" : "h-11 text-sm"
                    }`}
                />
                {query.length > 0 && (
                    <button
                        type="button"
                        onClick={handleClear}
                        aria-label="Clear search query"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#111827]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            <button
                type="submit"
                className={`neo-btn neo-btn-yellow shrink-0 ${
                    isLarge ? "h-12 px-6 text-base" : "h-11 px-4 text-sm"
                }`}
            >
                <Search className="h-4 w-4" />
                <span>{buttonLabel}</span>
            </button>
        </form>
    );
}
