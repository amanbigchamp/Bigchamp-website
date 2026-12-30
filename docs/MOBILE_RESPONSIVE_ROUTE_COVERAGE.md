# BIGCHAMP — Mobile Responsive Route Coverage

## Summary
- **Applications Audited & Updated:** 5 (`frontend2`, `frontend`, `admin`, `partner`, `portal`)
- **Automated Playwright Runtime Checks:** 154 (14 routes × 11 viewports, 0 failures)
- **Authenticated / Secondary Routes Audited & Hardened in Source:** All customer account, checkout, admin management tables, partner portal, and aspirant portal views via shared responsive CSS, layout shells, and table wrappers.

---

## 1. `frontend2` (Modern Storefront — Port 4030)
| Route / View | Status | Verification Method | Notes |
|---|---|---|---|
| `/` (Overview / Home) | Optimized & Tested | Playwright (11 viewports) + Screenshot | Hero, HotspotShowcase mobile card, ScrollStackHorizontal mobile snap carousel, hidden mobile floating tabs |
| `/shop` | Optimized & Tested | Playwright (11 viewports) + Screenshot | 1-col `<360px`, 2-col `>=360px`, 3-col `xl` grid |
| `/product/:slug` | Optimized | Source + Build | Sticky mobile bottom purchase bar + `safe-bottom` |
| `/bundles` | Optimized & Tested | Playwright (11 viewports) | Responsive promo grid + wrapped coupon footer |
| `/membership` | Optimized & Tested | Playwright (11 viewports) | Responsive Digital Athlete Pass + camera/DOB capture |
| `/stay-medical` | Optimized & Tested | Playwright (11 viewports) | Responsive hub cards & modal triggers |
| `/checkout` | Optimized & Tested | Playwright (11 viewports) | Responsive header wrap + stacked address/summary |
| `/orders`, `/wallet`, `/cookie-draw` | Optimized | Shared layout + Build | Global `overflow-x: clip` + `16px` mobile inputs |

## 2. `frontend` (Classic Storefront & Customer Account — Port 4000)
| Route / View | Status | Verification Method | Notes |
|---|---|---|---|
| `/` (Landing) | Optimized & Tested | Playwright (11 viewports) + Screenshot | Header mega-dropdown constrained via `min(540px, calc(100vw - 2rem))` |
| `/store` | Optimized & Tested | Playwright (11 viewports) | Responsive grid & filters |
| `/login`, `/register` | Optimized & Tested | Playwright (11 viewports) | `16px` mobile inputs (iOS zoom safe) |
| `/membership` | Optimized & Tested | Playwright (11 viewports) | Responsive card & benefits |
| `/account`, `/orders`, `/wallet`, `/card`, `/coupons`, `/profile`, `/settings`, `/claim-center` | Optimized | Source + Build | `CustomerAccountLayout` mobile horizontal pill nav (`lg:hidden`) + desktop sidebar (`hidden lg:block`) |

## 3. `admin` (Admin Control Center — Port 4001)
| Route / View | Status | Verification Method | Notes |
|---|---|---|---|
| `/login` | Optimized & Tested | Playwright (11 viewports) + Screenshot | Responsive login card |
| `AdminLayout` (All authenticated routes) | Optimized | Source + Build | Mobile slide-out drawer + compact `320px` header (`Website | Portal` switcher + status dot) |
| All 13 Admin `<table>` pages (`Orders`, `Products`, `Users`, `Payments`, `Memberships`, `Partners`, `Finance`, `OffersCoupons`, `ClaimManagement`, `CookeyBuyers`, `MediaStudio`, `PortalProfiles`) | Optimized | Source + `Select-String` + Build | Added missing `overflow-x-auto` to `MediaStudioPage.jsx`; all 13 tables verified scrollable |

## 4. `partner` (Partner Check-in Portal — Port 4002)
| Route / View | Status | Verification Method | Notes |
|---|---|---|---|
| `/login` | Optimized & Tested | Playwright (11 viewports) + Screenshot | Responsive login card |
| `/`, `/scan`, `/history` | Optimized | Source + Build | `PartnerLayout` mobile tab bar + responsive cards |

## 5. `portal` (Apki Bari Aspirant Portal — Port 4003)
| Route / View | Status | Verification Method | Notes |
|---|---|---|---|
| `/` (Login, Onboarding Wizard, Dashboard, Profile) | Optimized & Tested | Playwright (11 viewports) + Screenshot | Global `overflow-x: clip`, `16px` mobile inputs, responsive onboarding & dashboard layout |
