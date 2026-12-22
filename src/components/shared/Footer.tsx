import Link from "next/link";
import {  Globe, Mail, MapPin } from "lucide-react";
import { PixelMartLogo } from "./BrandAndProgress";

export function Footer() {
    return (
        <footer className="border-t-[1.5px] border-[#111827] bg-white">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                    {/* Brand Column (Swiss Editorial Highlight Block) */}
                    <div className="rounded-xl border-[1.5px] border-[#111827] bg-[#facc15] p-6 shadow-[4px_4px_0px_#111827] md:col-span-5">
                        <PixelMartLogo onYellow />
                        <p className="mt-3 text-sm leading-relaxed text-[#111827]/90">
                            A curated multi-vendor marketplace for indie creators and engineers
                            to publish, discover, and securely download digital products—from UI
                            kits to production source code.
                        </p>
                        <div className="mt-5 flex items-center gap-2.5">
                            {/* Official New X Logo (Required by Assignment) */}
                            <a
                                href="https://x.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Follow PixelMart on X"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-white text-[#111827] transition hover:-translate-y-0.5"
                            >
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="PixelMart on GitHub"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-white text-[#111827] transition hover:-translate-y-0.5"
                            >
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                                </svg>
                            </a>
                            <a
                                href="https://pixelmart.dev"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="PixelMart Website"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-white text-[#111827] transition hover:-translate-y-0.5"
                            >
                                <Globe className="h-4 w-4" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Navigation */}
                    <div className="md:col-span-3">
                        <h3 className="font-mono-data text-xs font-bold uppercase tracking-wider text-slate-500">
                            Marketplace
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#111827]">
                            <li><Link href="/" className="hover:text-[#4f46e5]">Home</Link></li>
                            <li><Link href="/explore" className="hover:text-[#4f46e5]">Explore Products</Link></li>
                            <li><Link href="/become-a-seller" className="hover:text-[#4f46e5]">Become a Seller</Link></li>
                            <li><Link href="/about" className="hover:text-[#4f46e5]">About PixelMart</Link></li>
                            <li><Link href="/contact" className="hover:text-[#4f46e5]">Contact Support</Link></li>
                        </ul>
                    </div>

                    {/* Legal & Contact */}
                    <div className="md:col-span-4">
                        <h3 className="font-mono-data text-xs font-bold uppercase tracking-wider text-slate-500">
                            Legal & Contact
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#111827]">
                            <li>
                                <Link href="/privacy-policy" className="hover:text-[#4f46e5]">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="hover:text-[#4f46e5]">
                                    Terms & Conditions
                                </Link>
                            </li>
                        </ul>
                        <div className="mt-5 space-y-2 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-3.5 text-xs text-slate-700">
                            <p className="flex items-center gap-2 font-medium text-[#111827]">
                                <Mail className="h-3.5 w-3.5 text-[#4f46e5]" />
                                support@pixelmart.dev
                            </p>
                            <p className="flex items-center gap-2">
                                <MapPin className="h-3.5 w-3.5 text-[#4f46e5]" />
                                Dhaka, Bangladesh — Worldwide Digital Delivery
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
                    <p className="font-mono-data">
                        © 2026 PIXELMART DIGITAL MARKETPLACE. ALL RIGHTS RESERVED.
                    </p>
                    <p className="font-mono-data uppercase">
                        CURATED ASSETS • INSTANT SECURE DOWNLOADS
                    </p>
                </div>
            </div>
        </footer>
    );
}