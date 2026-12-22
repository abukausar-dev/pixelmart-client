"use client";

import React from "react";
import { motion } from "framer-motion";
import { CINEMATIC_EASE } from "@/components/motion/MotionPrimitives";

interface AuthCardShellProps {
    badge: string;
    title: string;
    subtitle: string;
    children: React.ReactNode;
}

export function AuthCardShell({
    badge,
    title,
    subtitle,
    children,
}: AuthCardShellProps) {
    return (
        <section className="bg-archival-grid flex min-h-[calc(100vh-4rem)] w-full items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
                className="neo-card w-full max-w-lg p-5 sm:p-8"
            >
                <div className="mb-6 text-center">
                    <span className="neo-badge mb-3 bg-[#facc15] text-[#111827]">
                        {badge}
                    </span>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                        {title}
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
                </div>
                {children}
            </motion.div>
        </section>
    );
}