# PixelMart — Digital Product Marketplace (Web Client)

**PixelMart** is a full-stack, multi-vendor digital asset marketplace where independent designers, developers, and studios sell production-ready UI kits, website templates, source-code packages, vector icon systems, presentation decks, and technical guides — backed by verified Stripe payments, protected instant downloads, and a live database-grounded AI shopping assistant.

- **Live Application:** https://pixelmart-client-rho.vercel.app
- **Live Backend API:** https://pixelmart-server-sepia.vercel.app
- **Backend Repository:** https://github.com/abukausar-dev/pixelmart-server

---

## Who It's Built For

- **Buyers & Product Teams:** Discover vetted digital assets with URL-synced multi-filtering, side-by-side 3-product comparison, category promo codes, Stripe Checkout, printable product-wise Pay Slips, and lifetime access to protected downloads & version updates.
- **Independent Creators (Sellers):** Apply to open a storefront, publish digital products with ImgBB preview galleries and release changelogs, track monthly sales & 90% net earnings with interactive analytics, and earn a Verified Creator Badge.
- **Platform Operators (Admins):** Oversee marketplace health through real-time revenue, user growth, and catalog charts; moderate products and reviews with structured feedback; manage users, creator applications, verified badges, coupons, orders, and sanitized payment audit logs.

---

## Key Capabilities

### Storefront & Discovery
- **Editorial Marketplace Experience:** Refined Neo-Brutalist design system built for readability, high-contrast hierarchy, and full responsiveness across mobile, tablet, and desktop.
- **URL-Synced Explore Catalog (`/explore`):** Combined search (by title, creator, category, format, or tags), category/price/rating/file-type filters, sorting, and server-side pagination synced directly to shareable URL parameters.
- **Product Details & Creator Storefronts (`/products/[id]`, `/sellers/[id]`):** Interactive preview gallery, file metadata, creator release update notes, verified-purchaser reviews, and public creator profiles.
- **Side-by-Side Comparison (`/compare`):** Compare up to 3 digital products across price, rating, format, file size, and sales with automatic **Best Value** and **Top Rated** highlights.
- **Live Backend-Aware AI Chatbot:** Floating multi-turn conversational assistant powered by Google Gemini, grounded in live approved products, active promo coupons, verified creators, and platform policies — attaching clickable product cards when recommendations fit.

### Commerce & Authentication
- **Dual Authentication:** Email/Password and Google OAuth powered by BetterAuth, issuing short-lived cryptographic JWTs verified asymmetrically via JWKS by the Express API.
- **Per-User Scoped Cart & Checkout (`/checkout`):** User-isolated cart and comparison state, live server-side coupon validation, Stripe Checkout redirect, and backend-verified payment confirmation pages.
- **Strict Role-Based Access Control:** Dedicated, reload-safe workspaces for **Buyers**, **Sellers**, and **Admins** with automatic role routing and suspended-account protection.

### Role-Specific Dashboards
- **Buyer Workspace (`/dashboard/buyer`):** Spending & download KPIs, order history with protected asset downloads, release update notifications, printable product-wise **Pay Slips**, review management, wishlist, and profile editor with ImgBB avatar uploads.
- **Seller Studio (`/dashboard/seller`):** Interactive Recharts sales & 90% net earnings charts, product submission/editing with ImgBB uploads and update notes, rejection feedback banners, sales ledger, 90/10 payout breakdown, customer reviews filter, and Verified Creator Badge requests.
- **Admin Console (`/dashboard/admin`):** Real-time revenue Area chart, user registration Bar chart, and category distribution Donut chart; paginated user management with sole-admin safeguards; seller application & verification review; product & review moderation; read-only order/payment audit logs; and category coupon management.

---

## Architecture Overview

```text
Browser (Next.js App Router + React + Tailwind CSS)
   │
   ├── Auth & Session (/api/auth/* via BetterAuth + MongoDB)
   │     ├── Email/Password & Google OAuth
   │     ├── HttpOnly session cookies
   │     └── Exposes public JWKS (/api/auth/jwks) & issues signed JWTs
   │
   └── REST API Calls (Bearer JWT -> Express Backend on Vercel)
         ├── Catalog, Search, Cart Pricing, Coupons & Protected Downloads
         ├── Stripe Checkout Initiation & Server-Side Verification
         ├── MongoDB Aggregation Pipelines for Dashboard Analytics
         └── Multi-Turn Gemini AI Concierge Grounded in Live DB Data
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & UI** | Next.js (App Router, Turbopack), React, TypeScript, Tailwind CSS, ShadCN UI / Base UI |
| **Data Visualization & Motion** | Recharts, Framer Motion, Lucide Icons, Sonner |
| **Authentication** | BetterAuth (Email/Password, Google OAuth, JWT & JWKS plugins) |
| **Media & Storage** | ImgBB Image Upload API, MongoDB |
| **Deployment** | Vercel |

---

## Interactive Demo Accounts

One-click demo buttons are available directly on `/login` so you can explore all three roles immediately:

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@pixelmart.dev` | `Admin@1234` |
| **Seller** | `studio.nova@pixelmart.dev` | `Seller@1234` |
| **Buyer** | `buyer.alex@pixelmart.dev` | `Buyer@1234` |

---

## Local Development

### Prerequisites
- Node.js & `pnpm`
- MongoDB Atlas database
- Running instance of [`pixelmart-server`](https://github.com/abukausar-dev/pixelmart-server)

### Setup
1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/abukausar-dev/pixelmart-client.git
   cd pixelmart-client
   pnpm install
   ```
2. Copy `.env.example` to `.env.local` and configure your environment variables:
   - `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`
   - `MONGODB_URI`, `DB_NAME`
   - `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   - `NEXT_PUBLIC_IMGBB_API_KEY`
3. Start the development server:
   ```bash
   pnpm dev
   ```
4. Build and lint for production:
   ```bash
   pnpm lint
   pnpm build
   ```
