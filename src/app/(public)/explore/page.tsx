import React, { Suspense } from "react";
import { ExploreClient } from "@/components/explore/ExploreClient";

function ExploreFallback() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="neo-card h-32 animate-pulse bg-white" />
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="neo-card h-[360px] animate-pulse bg-white"
                    />
                ))}
            </div>
        </div>
    );
}

export default function ExplorePage() {
    return (
        <Suspense fallback={<ExploreFallback />}>
            <ExploreClient />
        </Suspense>
    );
}
