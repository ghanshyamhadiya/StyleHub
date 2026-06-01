# ⚡ StyleHub

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Persistance-green?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS%20v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployment-black?style=for-the-badge&logo=vercel)](https://vercel.com/)

StyleHub is a high-performance, dark-themed, production-grade **streetwear e-commerce platform** built on the **Next.js 14 App Router**. 

It is designed with a premium, motion-heavy streetwear aesthetic (featuring deep charcoal surfaces, sleek glassmorphic overlays, and neon yellow accents) and implements a robust, multi-role merchant architecture supporting customers, independent sellers, and platform administrators.

🔗 **Live URL:** [https://sttylehub.vercel.app/](https://sttylehub.vercel.app/)

---

## 📖 Table of Contents

- [🏛️ System Architecture](#️-system-architecture)
- [👥 Core Roles & Features](#-core-roles--features)
  - [🛍️ Customer Storefront](#️-customer-storefront)
  - [🏪 Seller Operations](#-seller-operations)
  - [🛡️ Admin Dashboard](#️-admin-dashboard)
- [🛠️ Tech Stack](#️-tech-stack)
- [📦 Database Models Schema](#-database-models-schema)
- [🔄 Core Business & Technical Flows](#-core-business--technical-flows)
- [⚙️ Local Setup Guide](#️-local-setup-guide)
- [🔑 Environment Variables](#-environment-variables)
- [🤖 Automated Workflows & Testing](#-automated-workflows--testing)
- [🚀 Deployment Notes](#-deployment-notes)

---

## 🏛️ System Architecture

StyleHub enforces a strict layer separation. Page routes orchestration is handled in `src/app`, page-level layout components in `src/components/screens`, and domain logic is encapsulated within decoupled **Services** under `src/lib/services`.

```mermaid
graph TD
    classDef client fill:#1f1f1f,stroke:#F5F500,stroke-width:2px,color:#fff;
    classDef server fill:#2d2d2d,stroke:#3b82f6,stroke-width:2px,color:#fff;
    classDef db fill:#1e3f20,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef ext fill:#3f1e1e,stroke:#ef4444,stroke-width:2px,color:#fff;
    
    subgraph Client ["Client Layer (React / Tailwind CSS / Framer Motion / Zustand)"]
        SF[Storefront UX]:::client
        SD[Seller Dashboard]:::client
        AD[Admin Dashboard]:::client
    end
    
    subgraph App ["Next.js Router & Service Layer"]
        R[API Routes & Server Actions]:::server
        H[Auth & Rate-Limit Middleware]:::server
        SS[Seller Service]:::server
        CS[Coupon Service]:::server
        OS[Order Service]:::server
        NS[Notification Service]:::server
        RS[Review Service]:::server
    end
    
    subgraph Storage ["Data Persistence"]
        DB[(MongoDB Mongoose)]:::db
        RD[(Upstash Redis Cache/Rate Limit)]:::db
    end
    
    subgraph Integrations ["Third-Party Integrations"]
        AUTH[NextAuth / Google Auth]:::ext
        PAY[Stripe & Razorpay APIs]:::ext
        CLD[Cloudinary CDN]:::ext
        MAIL[Nodemailer SMTP]:::ext
    end
    
    SF & SD & AD --> R
    R --> H
    H --> SS & CS & OS & NS & RS
    SS & CS & OS & NS & RS --> DB
    SS & CS & OS & NS & RS --> RD
    
    OS --> PAY
    SS & OS --> MAIL
    R --> AUTH
    SF & SD & AD --> CLD
```

---

## 👥 Core Roles & Features

### 🛍️ Customer Storefront
*   **Dynamic Catalog & Discovery:** Multi-column mega-menu on desktop; responsive accordion drawer on mobile. Explicit `2 / 3 / 4` storefront grids with customizable filters.
*   **Robust Variant Selector:** Dynamic price and stock resolution based on real-time size and color variant availability.
*   **Cart & Wishlist Engine:** Fully client-persisted via Zustand, operating with precise variant-level SKU, stock check, and price snapshots.
*   **Checkout & Payments:** Flexible checkouts supporting Stripe (Cards), Razorpay (India local), and Cash on Delivery (COD). Shipping fees are dynamically adjusted based on loyalty rules.
*   **Reviews & Moderation:** Verified purchase tagging, review ratings aggregate calculations, and text-based reviews.
*   **Personalization:** Address books, orders tracking timelines, wishlist saves, and in-app system notifications.

### 🏪 Seller Operations
*   **Vendor Onboarding Portal:** Dedicated `/sell-on-stylehub` acquisition landing page, detailed registration form, and automatic admin notification trigger.
*   **Dashboard & Analytics:** Comprehensive analytics reporting on sales, order velocity, and metrics.
*   **Catalog Management:** Add and modify product listings, configure size/color matrix, upload media to Cloudinary, and manage stock quantities.
*   **Payout Controls:** Submit payout requests for completed earnings; monitor transaction history and commission deductions.

### 🛡️ Admin Dashboard
*   **Merchandising Operations:** Moderation controls for all seller products, active status toggling, and categories configuration.
*   **Order Fulfillment Console:** Centralized tracking of global order status, dispatch actions, cancellation handling, and logistics tracking updates.
*   **User & Seller Auditing:** View/manage roles, approve/reject pending vendor profiles, and monitor platform payout requests.
*   **Marketing & Promotions System:** Create target-audience coupons, configure store-wide shipping configurations, loyalty rules, and platform commission rates.
*   **System Integrity & Settings:** Full audit logging visible in settings dashboard, homepage editor (custom Hero assets, promotional grids, and featured categories config).

---

## 🛠️ Tech Stack

*   **Core:** Next.js `14.2.x` (App Router), React `18`, TypeScript `5`
*   **Styling & UI:** Tailwind CSS `v4`, React Hot Toast
*   **Animations:** Framer Motion, GSAP, Lottie React, React CountUp, Swiper
*   **Database:** MongoDB via Mongoose
*   **Performance & Security:** `@upstash/redis` & `@upstash/ratelimit` (caching, OTP lockout, API rate limits)
*   **Authentication:** `next-auth` (Credentials + Google OAuth provider support)
*   **Payments:** Stripe SDK, Razorpay SDK
*   **Media Hosting:** Cloudinary (CDN storage & uploads optimization)
*   **Email Utility:** Nodemailer SMTP
*   **Forms & Validation:** React Hook Form, Zod schemas
*   **State Management:** Zustand (Stores for cart, wishlists)

---

## 📦 Database Models Schema

All database models reside in [`src/lib/models`](file:///d:/New%20folder/codex/stylehub/src/lib/models):

| Model | Core Responsibility & Features |
| :--- | :--- |
| **`User`** | Access credentials, roles assignment (`user`, `seller`, `admin`), address book, and profiles info. |
| **`Product`** | Catalog details. Integrates size/color combinations, variant-level prices, inventory levels, SKUs, and sales logs. |
| **`Category`** | Navigation groupings (Men, Women, Unisex) with associated meta imagery. |
| **`Order`** | Unique purchase snapshots, tracking, order history, address details, and payment metrics. |
| **`Review`** | Customer feedback with verified tags and admin approval toggle. |
| **`Seller`** | Vendor application records, store configurations, earnings ledger, and bank details. |
| **`Coupon`** | Eligibility parameters, audience limits, categories, cap restrictions, and usage metrics. |
| **`StoreConfig`** | Base shipping values, loyalty exceptions, platform commission rates, and checkout configurations. |
| **`Notification`** | Event-triggered operational notifications (approvals, messages, alerts). |
| **`PayoutRequest`** | Seller payout lifecycle status (Pending, Transferred, Rejected) and receipts. |
| **`DailyStat`** / **`SellerDailyStat`** | Aggregated data arrays to populate charts and admin analytics widgets. |

---

## 🔄 Core Business & Technical Flows

### 📈 Variant Pricing & Stock Deduction
To prevent database race conditions and Mongoose `VersionError` failures during simultaneous purchases:
1. Product variants operate as the final source of truth for pricing and stock.
2. The model derives product-level `price` and `discountPrice` dynamically from the lowest active variant values.
3. Inventory changes during checkout are grouped by product ID, updating and saving a single product document instance instead of making separate Mongoose queries.

### 💳 Shipping & Loyalty Logic
Dynamic shipping fees are determined during cart checkout by querying `/api/store-config/shipping`. The backend checks the global `StoreConfig` for base fees and free-shipping thresholds, and dynamically recalculates based on user loyalty status (e.g., number of delivered orders).

### 🏷️ Coupon Validation rules
The coupon validator validates coupon codes against strict rules:
*   Checks expiration and total usage limits.
*   Enforces customer eligibility (audience parameters) and limits usage per-user.
*   Validates category-level restrictions and minimum order requirements.

### 🛡️ Redis caching & OTP System
To ensure system performance and reliability, the Redis abstraction (via Upstash Redis) operates with a fallback:
*   **OTP Verification:** signup/reset codes are stored in Redis with a 5-minute TTL, enforcing a 60-second resend cooldown and 10-minute lockout after 5 failed verification attempts.
*   **Caching:** Read-heavy API endpoints (`/api/products/featured`, `/api/categories`, etc.) are cached.
*   **Fail-Safe:** If Redis is down, the system gracefully falls back to database queries and in-memory caches without disrupting checkout flows.

---

## ⚙️ Local Setup Guide

Follow these steps to configure StyleHub in a local development environment:

### 1. Install Dependencies
Ensure Node.js is installed. Run the following command in the project root:
```bash
npm install
```

### 2. Configure Environment variables
Copy the environment variables template to create your local config file:
```bash
copy .env.example .env.local
```
Open `.env.local` and populate it with your local credentials. See the [Environment Variables](#-environment-variables) section below for detailed instructions.

### 3. Seed Mock Catalog Data
Populate your MongoDB instance with realistic seed data (including variant-priced catalog models, categories, user profiles, and test products):
```bash
npm run seed
```
> [!NOTE]
> The seeding script preserves configured admin profiles and generates active variants with deterministic SKUs, price calculations, and stock levels.

### 4. Run Development Server
Start the Next.js local server:
```bash
npm run dev
```
> [!TIP]
> The app executes a lightweight preflight compilation validator (`ensure-next-output.mjs`) to verify Next.js cache health and rebuild stale chunk files automatically before spawning.

### 5. Build and Preview for Production
Verify production stability and build behavior locally:
```bash
npm run build
npm run start
```

---

## 🔑 Environment Variables

The application relies on several environment configuration variables. A sample setup is outlined in [`.env.example`](file:///d:/New%20folder/codex/stylehub/.env.example):

| Variable Group | Name | Description / Requirement |
| :--- | :--- | :--- |
| **Database** | `MONGODB_URI` | MongoDB Connection URI. |
| **Authentication** | `NEXTAUTH_URL` | Base URL of the deployment (e.g., `http://localhost:3000`). |
| | `NEXTAUTH_SECRET` | NextAuth cryptographic secret for token signing. |
| | `GOOGLE_CLIENT_ID` | Client ID for Google OAuth authentication. |
| | `GOOGLE_CLIENT_SECRET` | Client Secret for Google OAuth. |
| | `NEXT_PUBLIC_GOOGLE_ENABLED`| Enable/disable Google login buttons (`true`/`false`). |
| **Media (Cloudinary)** | `CLOUDINARY_CLOUD_NAME`| Cloud Name credential from Cloudinary. |
| | `CLOUDINARY_API_KEY` | API Key for media uploads. |
| | `CLOUDINARY_API_SECRET` | API Secret. |
| **Payments** | `RAZORPAY_KEY_ID` | Razorpay API Key ID. |
| | `RAZORPAY_KEY_SECRET` | Razorpay API Key Secret. |
| | `STRIPE_SECRET_KEY` | Stripe API Secret Key. |
| | `STRIPE_WEBHOOK_SECRET` | Webhook signature verification key. |
| **Transactional Email** | `EMAIL_HOST` | SMTP server host address (e.g., Gmail SMTP). |
| | `EMAIL_PORT` | SMTP port (typically `587` or `465`). |
| | `EMAIL_USER` | Email account username. |
| | `EMAIL_PASS` | SMTP password/app password. |
| | `ADMIN_EMAIL` | Admin email address for receiving support notifications. |
| **Redis / Security** | `UPSTASH_REDIS_REST_URL`| Rest API URL of Upstash Redis database. |
| | `UPSTASH_REDIS_REST_TOKEN`| Rest Token. |

---

## 🤖 Automated Workflows & Testing

StyleHub contains a focused integration workflow runner that validates key service layers with mock model boundaries to ensure correctness without relying on brittle UI DOM tests.

### Scripts
*   **Run Integration Tests:**
    ```bash
    npm run test
    ```
    This validates:
    *   Vendor Application -> Admin Approval -> Role Promotion lifecycle.
    *   Coupon validation rules and calculation logic.
    *   Checkout price calculation -> Order creation totals.
    *   Review approval logic and aggregate rating updates.
*   **Static Type Check:**
    ```bash
    npm run typecheck
    ```
*   **ESLint verification:**
    ```bash
    npm run lint
    ```
*   **Clear Next.js Cache:**
    ```bash
    npm run clean:next
    ```

---

## 🚀 Deployment Notes

When deploying StyleHub to environments like **Vercel**:

1.  **Vercel Routing & Build:** 
    Ensure Vercel is configured to build using `npm run build`. The preflight build script handles manifest checks automatically.
2.  **Auth Callbacks:**
    Make sure your `NEXTAUTH_URL` is set to your production domain, and your Google OAuth console includes the production hostname in allowed JavaScript origins and redirect URIs (`/api/auth/callback/google`).
3.  **Payment Webhooks Configuration:**
    Configure Stripe webhooks in the Stripe Dashboard to forward events to `https://your-domain.com/api/payment/stripe-webhook`. Set the generated `STRIPE_WEBHOOK_SECRET` env variable in production.
4.  **Cloudinary Assets:**
    Ensure Cloudinary settings allow signed/unsigned uploads as configured in admin and seller dashboards.
5.  **Upstash Redis Setup:**
    Wire up `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to enable production-grade rate limiting, OTP brute-force protection, and caching performance.

---

## 👤 Author

* **Ghanshyam Hadiya**
  * Email: [hadiyaghanshyam13@gmail.com](mailto:hadiyaghanshyam13@gmail.com)
  * LinkedIn: [Ghanshyam Hadiya](https://www.linkedin.com/in/ghanshyam-hadiya-13971b2bb/)
  * GitHub: [@ghanshyamhadiya](https://github.com/ghanshyamhadiya)