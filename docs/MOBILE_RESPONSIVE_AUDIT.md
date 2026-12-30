# BIGCHAMP — Complete Mobile Responsive Audit

**Date:** 2026-12-22  
**Scope:** End-to-end audit of all 5 frontend applications in `c:\Users\anura\Desktop\MyPC\B-C` before mobile responsive transformation.

---

## 1. Application & Architecture Inventory

| App | Directory | Port | Framework & Styling | Primary Purpose |
|---|---|---:|---|---|
| **Modern Storefront** | `frontend2/` | `4030` | React 18, Vite, Tailwind CSS 3, Lucide | Active public website, shop, product detail, bundles, stays & medical, checkout, customer account |
| **Classic Storefront** | `frontend/` | `4000` | React 18, Vite, Tailwind CSS 3, React Router, Lenis | Classic landing, public pages, auth, customer dashboard (`/dashboard/*`), checkout |
| **Admin Console** | `admin/` | `4001` | React 18, Vite, Tailwind CSS 3, React Router | Website & Portal management console (`Website \| Portal` switcher), 20+ management pages, 13 tables, 27 modals |
| **Partner Portal** | `partner/` | `4002` | React 18, Vite, Tailwind CSS 3, React Router | Partner / B2B QR scan, verification, dashboard, history |
| **Apki Bari Portal** | `portal/` | `4003` | React 18, Vite, Tailwind CSS 3 | Aspirant login (Card No. + OTP), 4-step onboarding, dashboard & profile |

---

## 2. Complete Route Inventory & Mobile Audit

### 2.1 `frontend2` (Port `4030` — Path-based SPA in `frontend2/src/App.jsx`)

| Route | Page / Component | Current Desktop Structure | Mobile Audit Findings |
|---|---|---|---|
| `/` | `QuantumHero`, `CategoryCarousel`, `ScrollExpandShowcase`, `HotspotShowcase`, `BundleBuilder`, `ScrollStackHorizontal`, `FeaturedProductShowcase`, `OfferAndComparison`, `FaqTestimonialsFooter` | Multi-column grids, sticky image showcases, floating hotspot pins, horizontal stack | Hero `min-h-[580px]` tall on 320px; header touch targets `< 44px`; mobile menu lacks scroll lock & Escape close; `HotspotShowcase` pins & labels tight on `< 400px`; `ScrollExpandShowcase` / `ScrollStackHorizontal` padding & card widths need fluid mobile scaling |
| `/shop` | `ShopPage.jsx` | 2-column desktop (sidebar filters + 3-col product grid) | Filter sidebar drawer needs smooth mobile bottom/side sheet; 2-col compact mobile grid (`grid-cols-1 xs:grid-cols-2`); sort/search bar wraps tightly on 320px |
| `/product/:slug` | `ProductDetailPage.jsx` | 12-col split (thumbnails + sticky image + details) + 4-col recommended | Needs touch-friendly horizontal thumbnail strip on mobile, sticky mobile bottom purchase bar (`Add to Cart` + `Buy Now`), and 2-col recommended grid on mobile |
| `/collections` | `CollectionsPage.jsx` | Multi-col collection showcase | Needs responsive grid stacking and compact mobile padding |
| `/bundles` | `BundlesPage.jsx` | Offers banner + interactive bundle builder | Bundle builder summary & cards need clean single-column mobile stacking & sticky summary CTA |
| `/stays` | `StaysPage.jsx` | Filterable Stay & Medical listings | Filter pills & cards need horizontal scroll/wrap without overflow |
| `/faqs` | `FaqsPage.jsx` | Accordion list | Needs larger touch targets (`>= 44px`) and readable padding |
| `/about` | `AboutPage.jsx` | Multi-col editorial layout | Needs responsive typography (`clamp()`) and stacked grid |
| `/checkout` | `CheckoutPage.jsx` | 2-col checkout form + order summary | Inputs need `16px` font-size on mobile to prevent iOS zoom; sticky/clear payment CTA |
| `/orders` | `OrdersPage.jsx` | Order cards + expandable items | Needs clean mobile wrapping for order status badges & item rows |
| `/membership` | `MembershipPage.jsx` | 2-col Digital Pass preview + activation form (live camera + DOB) | Camera preview & form need clean single-col mobile stacking |
| `/cookie-draw` | `CookieDrawPage.jsx` | Live draw card + ticket purchase | Needs responsive padding & readable countdown/ticket badges |
| `/wallet` | `WalletPage.jsx` | Balance summary + transaction ledger | Transaction rows need clean wrapping on 320px |
| `/profile` | `ProfilePage.jsx` | Account details + quick links | Form inputs need `>= 44px` tap targets & `16px` mobile font |

### 2.2 `admin` (Port `4001` — React Router in `admin/src/App.jsx`)

| Route | Page | Mobile Audit Findings |
|---|---|---|
| `/login` | `AdminLoginPage.jsx` | Centered card; inputs need `16px` mobile font & comfortable touch targets |
| `/dashboard` | `AdminDashboardPage.jsx` | KPI grid + quick links; works well with `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, needs compact mobile header |
| `/products`, `/orders`, `/users`, `/payments`, `/memberships`, `/coupons`, `/claims`, `/cookey`, `/partners`, `/portal/*` | Management Pages (13 `<table>`s, 27 modals) | **Critical:** Tables squeeze or require horizontal scroll on 320px–430px; `AdminLayout` topbar (`Website \| Portal` switcher + breadcrumb + `Operational` badge) can crowd on `< 400px`; modals already have `safe center` CSS, need responsive padding (`p-4 sm:p-6`) and full-width mobile buttons |
| `/stays-medical`, `/banners`, `/faqs`, `/settings`, `/media-library`, `/storefront-builder`, `/marketing-popups`, `/finance`, `/kyc`, `/lucky-draw` | Content & Config Pages | Forms & grids need single-col mobile stacking and `overflow-x-auto` on wide toolbars |

### 2.3 `partner` (Port `4002` — React Router in `partner/src/App.jsx`)

| Route | Page | Mobile Audit Findings |
|---|---|---|
| `/login` | `PartnerLoginPage.jsx` | Needs `16px` input font & clean mobile padding |
| `/dashboard` | `PartnerDashboardPage.jsx` | KPI cards & quick actions need 1-col / 2-col responsive grid |
| `/scan` | `ScanPage.jsx` | QR / Card verification form & result card need touch-friendly controls on mobile |
| `/history` | `HistoryPage.jsx` | Verification logs need clean mobile card layout without overflow |

### 2.4 `portal` (Port `4003` — State-driven SPA in `portal/src/App.jsx`)

| View | Component | Mobile Audit Findings |
|---|---|---|
| Login | `App.jsx` (`!token`) | `w-[340px]` bottom-center watermark & `w-[430px]` Chakra SVG are `pointer-events-none` inside `overflow-hidden`, safe; header & form padding should be `px-4 sm:px-10` on 320px |
| Onboarding | `AspirantProfileWizard.jsx` | Track cards & inputs work well; inputs should use `text-base sm:text-sm` to prevent iOS zoom; buttons `min-h-[44px]` |
| Dashboard & Profile | `App.jsx` (`overview`, `profile`) | Mobile sidebar drawer works; header & stats strip need clean spacing on 320px |

### 2.5 `frontend` (Port `4000` — Classic App in `frontend/src/App.jsx`)

| Area | Key Findings |
|---|---|
| Navigation | `CinematicHeader.jsx` line 268 has `w-[540px]` dropdown (`max-w-[calc(100vw-2rem)]` needed); `EcommerceHeader`, `LandingHeader`, `StorefrontHeader` need verified `>= 44px` mobile menu & cart buttons |
| Auth & Checkout | All auth cards use `w-full max-w-[440px]`; inputs need iOS zoom prevention (`text-base sm:text-sm`) |
| Public & Dashboard | `CustomerAccountLayout` sidebar & `DashboardLayout` need clean mobile drawer/tab bar; `OrdersPage` table needs `overflow-x-auto` |

---

## 3. Global & Shared Issues Identified

1. **Horizontal Overflow Risk:** `frontend2/src/index.css`, `admin/src/index.css`, `partner/src/index.css`, and `portal/src/index.css` do not enforce `overflow-x: clip` on `html, body` or `min-width: 0` defaults on flex/grid children.
2. **iOS Safari Input Auto-Zoom:** Inputs using `text-xs` (`12px`) or `text-sm` (`14px`) trigger unwanted zoom on iOS Safari when focused on `< 768px`. Global `@media (max-width: 767px)` rule or `text-base md:text-sm` fixes this across all 5 apps cleanly without altering desktop!
3. **Touch Target Sizes (`>= 44×44px`):** Header icon buttons (`p-1.5` = ~32px), quantity steppers, and modal close buttons need `min-h-[44px] min-w-[44px]` (or equivalent touch padding) on mobile.
4. **Reduced Motion & Safe Areas:** Add `@media (prefers-reduced-motion: reduce)` and `env(safe-area-inset-bottom)` support for sticky mobile bars and drawers.
5. **Admin Mobile Tables & Header:** Add clean mobile card/list views or responsive table utilities + compact mobile `AdminLayout` header.

---

## 4. Phased Execution Plan

- **Phase 1 (Foundation):** Add responsive CSS foundation (`overflow-x: clip`, fluid `clamp()` utilities, iOS `16px` mobile input rule, `prefers-reduced-motion`, safe-area padding) across all 5 apps' `index.css`.
- **Phase 2 (Shared Navigation & Drawers):** Upgrade `QuantumHeader` (`frontend2`), `CinematicHeader` (`frontend`), `AdminLayout` (`admin`), and `PartnerLayout` (`partner`) with body scroll lock, Escape close, `>= 44px` touch targets, and zero overflow at 320px.
- **Phase 3–5 (Storefront, E-commerce & Account):** Optimize `frontend2` homepage sections (`QuantumHero`, `HotspotShowcase`, `FeaturedProductShowcase`, `BundleBuilder`, `OfferAndComparison`), `ShopPage` mobile filter drawer, `ProductDetailPage` sticky mobile purchase bar, `CheckoutPage`, and account pages.
- **Phase 6–7 (Admin & Partner):** Upgrade `AdminLayout`, `AdminDashboardPage`, `OrdersPage`, `ProductsPage`, `UsersPage`, `PaymentsPage`, `MembershipsPage`, `PortalProfilesPage`, and `partner/` pages for mobile usability.
- **Phase 8–10 (Media, Playwright QA & Reports):** Build via Docker, run Playwright automated viewport & overflow/interaction tests across all 11 device profiles (`320px` to `1920px`), and generate the required audit/implementation/test/coverage reports.
