"use client";

import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { Layers } from "lucide-react";

export function PixelMartLogo({
    href = "/",
    onYellow = false,
}: {
    href?: string;
    onYellow?: boolean;
}) {
    return (
        <Link href={href} className="group inline-flex items-center gap-2.5">
            <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] border-[#111827] shadow-[2px_2px_0px_#111827] transition-transform group-hover:-translate-y-0.5 ${onYellow ? "bg-white" : "bg-[#facc15]"
                    }`}
            >
                <Layers className="h-5 w-5 text-[#111827]" strokeWidth={2.3} />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-[#111827]">
                Pixel
                <span
                    className={
                        onYellow
                            ? "underline decoration-2 underline-offset-4"
                            : "text-[#4f46e5]"
                    }
                >
                    Mart
                </span>
            </span>
        </Link>
    );
}

export function ScrollProgressBar() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 180,
        damping: 28,
        restDelta: 0.001,
    });

    return (
        <motion.div
            style={{ scaleX }}
            className="fixed left-0 right-0 top-0 z-50 h-1 origin-left bg-[#4f46e5]"
        />
    );
}