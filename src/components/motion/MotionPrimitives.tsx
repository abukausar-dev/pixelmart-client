"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";

// Custom cinematic cubic-bezier curve (smooth deceleration, zero jitter)
export const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;

interface CinematicRevealProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    delay?: number;
    yOffset?: number;
}

/**
 * Smoothly reveals sections and headings when scrolling into viewport.
 * Uses `once: true` so content stays visible and never flickers on scroll-up.
 */
export function CinematicReveal({
    children,
    delay = 0,
    yOffset = 24,
    className = "",
    ...props
}: CinematicRevealProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: yOffset }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                duration: 0.65,
                delay,
                ease: CINEMATIC_EASE,
            }}
            className={className}
            {...props}
        >
            {children}
        </motion.div>
    );
}

interface CinematicCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
}

/**
 * Subtle tactile hover lift for equal-height product & creator cards.
 * Keeps interaction crisp without hurting button click accuracy.
 */
export function CinematicCard({
    children,
    className = "",
    ...props
}: CinematicCardProps) {
    return (
        <motion.div
            whileHover={{ y: -6, transition: { duration: 0.25, ease: "easeOut" } }}
            whileTap={{ scale: 0.99 }}
            className={`h-full transition-shadow duration-300 hover:shadow-xl hover:shadow-indigo-500/10 ${className}`}
            {...props}
        >
            {children}
        </motion.div>
    );
}