import React from "react";
import { AuthGuard } from "@/components/guards/RouteGuards";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function SharedProfilePage() {
    return (
        <AuthGuard>
            <div className="min-h-screen bg-[#f6f4ee] py-10">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <ProfileEditor />
                </div>
            </div>
        </AuthGuard>
    );
}
