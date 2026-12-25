# PixelMart — Digital Product Marketplace Client

**PixelMart** is a Refined Neo-Brutalist Editorial multi-vendor Digital Product Marketplace built with **Next.js 16.5.3 (App Router, Turbopack)**, **React 19**, **Tailwind CSS v4**, **BetterAuth**, and **Framer Motion**.

- **Live Client URL:** https://pixelmart-client-rho.vercel.app
- **Live Server API:** https://pixelmart-server-sepia.vercel.app

---

## Demo Accounts (1-Click Fill Available on `/login`)

| Role | Email | Password | Highlights |
| --- | --- | --- | --- |
| **Admin** | `admin@pixelmart.dev` | `Admin@1234` | Full platform analytics, user/seller/product/review moderation & coupons |
| **Seller** | `studio.nova@pixelmart.dev` | `Seller@1234` | Verified Creator studio with 4 approved products, sales & 90/10 earnings |
| **Buyer** | `buyer.alex@pixelmart.dev` | `Buyer@1234` | Verified paid orders, protected downloads, Pay Slips, wishlist & reviews |

---

## Key Features

- **Refined Neo-Brutalist Editorial UI:** Warm Archival Paper (`#F6F4EE`), crisp `#111827` borders & hard offset shadows, `Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono`, equal-height `aspect-[16/10]` product cards, and responsive mobile-first layouts (`375px` to `1440px+`).
- **Dynamic Home Page (All 8+ Sections):** Hero with reusable SearchBar, 60fps GPU-composited 6-category Studio Preview reel + scroll-linked parallax pills, full-width Color-Blocked Category Marquee (2-col grid on mobile), Featured Products (`.limit(6)`), Trending Products, Recently Added, Featured Creators with Verified badges, Why Choose PixelMart + How It Works, Dynamic Customer Reviews, AI Asset Concierge, and Become a Seller CTA.
- **URL-Synced Explore Catalog (`/explore`):** Combined backend Search, Category, Price Range, Rating, File Format, Sorting, and Backend Pagination synced directly to URL query parameters.
- **Product Details (`/products/[id]`) & Public Creator Storefront (`/sellers/[id]`):** Interactive preview gallery, release update notes, Buy Now / Cart / Wishlist / Compare actions, verified creator badge, and verified-purchaser-only reviews CRUD.
- **Per-User Scoped Cart, Checkout & Stripe Verification:** User-isolated Cart & 3-Product Compare store (`useSyncExternalStore`), live backend category coupon validation (`SAVE10`, `PIXEL20`), Stripe Checkout redirect, and backend-verified `/payment/success`, `/payment/failed`, and `/payment/cancelled` flows.
- **Floating AI Chatbot & 3-Product Comparison (`/compare`):** Global bottom-right floating multi-turn AI Chatbot grounded in live MongoDB products, coupons, and creators, plus a side-by-side comparison matrix highlighting **Best Value** & **Top Rated** picks.
- **3 Role-Specific Dashboards (Reload-Safe `RoleGuard` → `AuthGuard`):**
  - **Buyer (`/dashboard/buyer`):** Clickable aggregation KPIs, My Purchases with protected instant downloads, update notes & printable product-wise **Pay Slip**, My Reviews CRUD, Wishlist, and ImgBB Profile Editor.
  - **Seller (`/dashboard/seller`):** Monthly sales & 90% net earnings charts, Add/Edit Product with ImgBB thumbnail & gallery upload, My Products with Admin rejection feedback, Sales ledger, 90/10 Earnings report, read-only Reviews filter, and Verified Creator Badge request.
  - **Admin (`/dashboard/admin`):** 3 MongoDB Aggregation charts, paginated User Management with sole-active-admin guard, Seller Applications & Verification review, paginated Product Moderation with mandatory rejection feedback, read-only Order Management, sanitized Payment Audit Logs, Review Moderation, and Category Coupon Management.

---

## Installed NPM Packages

### Production Dependencies
- `next` (`16.5.3`) — React App Router framework with Turbopack
- `react` (`19.3.1`) & `react-dom` (`19.3.1`) — UI runtime
- `better-auth` (`^1.7.31`) — Email/Password + Google OAuth + JWT plugin
- `mongodb` (`^7.10.1`) — MongoDB adapter client for BetterAuth
- `framer-motion` (`^15.0.3`) — Viewport reveals, parallax, and spring slide tracks
- `recharts` (`^3.11.3`) — Interactive Area, Bar, and Donut dashboard analytics charts
- `lucide-react` (`^1.94.0`) — Crisp editorial icon library
- `@base-ui/react` (`^1.10.0`) & `shadcn` (`^4.24.1`) — Accessible UI primitives
- `sonner` (`^2.0.8`) — Toast notifications
- `class-variance-authority` (`^0.7.1`), `cn` (`^0.5.2`), `tw-animate-css` (`^1.5.0`)

### Development Dependencies
- `tailwindcss` (`4.3.3`), `@tailwindcss/turbopack` (`4.3.3`)
- `typescript` (`^5`), `eslint` (`^10`), `eslint-config-next` (`16.5.3`)

---

## Local Setup & Scripts

1. Copy `.env.example` to `.env.local` and configure your keys.
2. Install and run:
   ```bash
   pnpm install
   pnpm dev
   ```
3. Verify lint & production build:
   ```bash
   pnpm lint
   pnpm build
   ```

## Vercel Deployment Configuration
- **Framework Preset:** Next.js
- **Required Env Vars:** `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, `MONGODB_URI`, `DB_NAME`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_IMGBB_API_KEY`
