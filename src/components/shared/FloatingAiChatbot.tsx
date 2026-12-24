"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    ArrowRight,
    Bot,
    Loader2,
    RotateCcw,
    Send,
    ShoppingCart,
    Sparkles,
    Star,
    X,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { getEffectivePrice, useStore } from "@/context/StoreContext";
import type { Product } from "@/types/marketplace";
import type { SessionUser } from "@/types/user";

interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    products?: Product[];
    source?: "ai" | "smart-fallback";
}

interface AiChatResponse {
    success: boolean;
    data: {
        reply: string;
        source: "ai" | "smart-fallback";
        products: Product[];
    };
}

const STARTER_PROMPTS = [
    "Best Next.js starter under $100?",
    "What coupon codes are active?",
    "Top rated Figma UI kits?",
    "How do seller payouts work?",
];

const INITIAL_MESSAGE: ChatMessage = {
    id: "welcome",
    role: "assistant",
    content:
        "Hi! I'm PixelMart AI — connected live to our catalog, verified creators, and active coupons. Ask me anything or describe what you're building!",
};

export function FloatingAiChatbot() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const scrollRef = useRef<HTMLDivElement | null>(null);
    const msgCounterRef = useRef(1);
    const { data: session } = useSession();
    const { addToCart } = useStore();
    const user = session?.user as SessionUser | undefined;
    const canShop = !user || user.role === "buyer";

    useEffect(() => {
        if (open && scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, open, isLoading]);

    const sendMessage = async (textOverride?: string) => {
        const text = (textOverride ?? input).trim();
        if (!text || isLoading) return;

        const userMsg: ChatMessage = {
            id: `u-${msgCounterRef.current++}`,
            role: "user",
            content: text,
        };

        const historyPayload = messages
            .filter((m) => m.id !== "welcome")
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content }));

        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            const res = await apiClient<AiChatResponse>("/ai/chat", {
                method: "POST",
                body: {
                    message: text,
                    history: historyPayload,
                },
            });

            const aiMsg: ChatMessage = {
                id: `a-${msgCounterRef.current++}`,
                role: "assistant",
                content: res.data.reply,
                products: res.data.products || [],
                source: res.data.source,
            };
            setMessages((prev) => [...prev, aiMsg]);
        } catch (err) {
            const msg =
                err instanceof ApiClientError
                    ? err.message
                    : "PixelMart AI is temporarily unavailable. Please try again.";
            toast.error(msg);
            setMessages((prev) => [
                ...prev,
                {
                    id: `e-${msgCounterRef.current++}`,
                    role: "assistant",
                    content:
                        "Sorry, I hit a quick snag reaching the server. Please try again in a moment!",
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setMessages([INITIAL_MESSAGE]);
        setInput("");
    };

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
            {/* Chat Window Panel */}
            {open && (
                <section
                    aria-label="PixelMart AI Chatbot"
                    className="mb-3 flex h-[min(560px,calc(100vh-110px))] w-[min(395px,calc(100vw-28px))] flex-col overflow-hidden rounded-2xl border-[2px] border-[#111827] bg-[#f6f4ee] shadow-[6px_6px_0px_#111827]"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-[#111827] bg-[#facc15] px-4 py-3">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-white text-[#111827]">
                                <Bot className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="flex items-center gap-1.5">
                                    <h2 className="font-display text-sm font-bold text-[#111827]">
                                        PixelMart AI
                                    </h2>
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#111827] bg-[#2dd4bf] px-1.5 py-0.5 font-mono-data text-[9px] font-bold uppercase text-[#111827]">
                                        Live DB
                                    </span>
                                </div>
                                <p className="font-mono-data text-[10px] text-[#111827]/75">
                                    Catalog · Coupons · Creators · Help
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={handleReset}
                                title="Reset conversation"
                                aria-label="Reset conversation"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-white text-[#111827] transition-transform hover:-translate-y-0.5"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                title="Close chat"
                                aria-label="Close chat"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-white text-[#111827] transition-transform hover:-translate-y-0.5"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Message Thread */}
                    <div
                        ref={scrollRef}
                        className="flex-1 space-y-3 overflow-y-auto px-3.5 py-4"
                    >
                        {messages.map((msg) => {
                            const isUser = msg.role === "user";
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col ${
                                        isUser ? "items-end" : "items-start"
                                    }`}
                                >
                                    <div
                                        className={`max-w-[88%] rounded-2xl border-[1.5px] border-[#111827] px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                                            isUser
                                                ? "rounded-br-sm bg-[#4f46e5] font-medium text-white shadow-[2px_2px_0px_#111827]"
                                                : "rounded-bl-sm bg-white text-[#111827] shadow-[2px_2px_0px_#111827]"
                                        }`}
                                    >
                                        <p className="whitespace-pre-wrap">
                                            {msg.content}
                                        </p>
                                    </div>

                                    {/* Inline Grounded Product Cards (only when AI recommends products) */}
                                    {!isUser &&
                                        msg.products &&
                                        msg.products.length > 0 && (
                                            <div className="mt-2 w-[92%] space-y-2">
                                                {msg.products.map((prod) => {
                                                    const price =
                                                        getEffectivePrice(prod);
                                                    return (
                                                        <div
                                                            key={prod._id}
                                                            className="flex items-center justify-between gap-2.5 rounded-xl border-[1.5px] border-[#111827] bg-white p-2.5 shadow-[2px_2px_0px_#111827]"
                                                        >
                                                            <div className="min-w-0 flex-1">
                                                                <p className="font-mono-data text-[9px] font-bold uppercase text-[#4f46e5]">
                                                                    {prod.categoryName} ·{" "}
                                                                    {prod.fileType}
                                                                </p>
                                                                <Link
                                                                    href={`/products/${prod._id}`}
                                                                    onClick={() =>
                                                                        setOpen(false)
                                                                    }
                                                                    className="line-clamp-1 font-display text-xs font-bold text-[#111827] hover:text-[#4f46e5]"
                                                                >
                                                                    {prod.title}
                                                                </Link>
                                                                <div className="mt-0.5 flex items-center gap-2 font-mono-data text-[11px] font-bold text-[#111827]">
                                                                    <span>
                                                                        ${price.toFixed(2)}
                                                                    </span>
                                                                    <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-600">
                                                                        <Star className="h-3 w-3 fill-[#facc15] text-[#111827]" />
                                                                        {prod.averageRating > 0
                                                                            ? prod.averageRating.toFixed(
                                                                                  1
                                                                              )
                                                                            : "New"}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <div className="flex shrink-0 items-center gap-1">
                                                                {canShop && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            addToCart(prod)
                                                                        }
                                                                        aria-label="Add to cart"
                                                                        className="neo-btn neo-btn-outline p-1.5"
                                                                    >
                                                                        <ShoppingCart className="h-3.5 w-3.5" />
                                                                    </button>
                                                                )}
                                                                <Link
                                                                    href={`/products/${prod._id}`}
                                                                    onClick={() =>
                                                                        setOpen(false)
                                                                    }
                                                                    className="neo-btn neo-btn-primary px-2.5 py-1.5 text-[11px]"
                                                                >
                                                                    View
                                                                    <ArrowRight className="h-3 w-3" />
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                </div>
                            );
                        })}

                        {/* Quick Starter Chips on fresh chat */}
                        {messages.length === 1 && !isLoading && (
                            <div className="pt-1">
                                <p className="mb-1.5 font-mono-data text-[10px] font-bold uppercase text-slate-500">
                                    Try asking:
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {STARTER_PROMPTS.map((chip) => (
                                        <button
                                            key={chip}
                                            type="button"
                                            onClick={() => void sendMessage(chip)}
                                            className="rounded-full border-[1.5px] border-[#111827] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111827] transition-colors hover:bg-[#facc15]"
                                        >
                                            {chip}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {isLoading && (
                            <div className="flex items-start">
                                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border-[1.5px] border-[#111827] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#111827] shadow-[2px_2px_0px_#111827]">
                                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#4f46e5]" />
                                    <span>PixelMart AI is thinking...</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input Bar */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            void sendMessage();
                        }}
                        className="flex items-center gap-2 border-t-[1.5px] border-[#111827] bg-white p-3"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about products, coupons, creators..."
                            className="neo-input h-10 flex-1 text-xs sm:text-sm"
                            maxLength={600}
                        />
                        <button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            aria-label="Send message"
                            className="neo-btn neo-btn-primary h-10 px-3.5"
                        >
                            <Send className="h-4 w-4" />
                        </button>
                    </form>
                </section>
            )}

            {/* Floating Launcher Pill */}
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-label={open ? "Close PixelMart AI Chat" : "Open PixelMart AI Chat"}
                className="group flex items-center gap-2.5 rounded-full border-[2px] border-[#111827] bg-[#facc15] px-4 py-3 text-sm font-bold text-[#111827] shadow-[4px_4px_0px_#111827] transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
                <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-[#111827] bg-[#4f46e5] text-white">
                    {open ? (
                        <X className="h-4 w-4" />
                    ) : (
                        <Sparkles className="h-4 w-4" />
                    )}
                    {!open && (
                        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#111827] bg-[#2dd4bf]" />
                    )}
                </span>
                <span className="font-display pr-1">
                    {open ? "Close AI" : "Ask PixelMart AI"}
                </span>
            </button>
        </div>
    );
}
