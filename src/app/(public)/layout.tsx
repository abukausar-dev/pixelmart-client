import React, { Suspense } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { ScrollProgressBar } from "@/components/shared/BrandAndProgress";
import { FloatingAiChatbot } from "@/components/shared/FloatingAiChatbot";

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col">
            <ScrollProgressBar />
            <Suspense
                fallback={
                    <header className="sticky top-0 z-40 h-16 border-b-[1.5px] border-[#111827] bg-[#f6f4ee]" />
                }
            >
                <Navbar />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Footer />
            <FloatingAiChatbot />
        </div>
    );
}