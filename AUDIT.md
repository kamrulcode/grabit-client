# Frontend Architecture Audit

Audit of `client/` against [`docs/04-ui-ux-design.md`](../docs/04-ui-ux-design.md),
[`docs/05-page-and-route-structure.md`](../docs/05-page-and-route-structure.md),
[`docs/06-component-structure.md`](../docs/06-component-structure.md) and
[`docs/15-development-roadmap.md`](../docs/15-development-roadmap.md).

**Date:** 2026-12-22 · **Scope:** inventory and gap analysis only — no existing code was changed.

---

## 1. Headline

| Area | Built | Specified | Gap |
|---|---|---|---|
| Routes (pages) | **3** | 39 | 36 |
| shadcn/ui primitives | **6** | 25 | ~20 |
| Domain components | **20** | ~105 | ~85 |
| Sample data sets | **2** | ~7 | 5 |
| Roadmap phases complete | **~1.5 of 9** | 9 | P1 partial, P2–P8 open |

The foundation (P0) is solid and the design system is further ahead than the page
count suggests. The binding constraint is that **no data-display infrastructure
exists yet** — no `DataTable`, no skeletons, no empty/error states — and every
dashboard page in P3–P6 depends on it.

---

## 2. What exists today

### Routes
```
/                 (marketing)/page.tsx     Homepage, 6 sections
/login            (auth)/login             UI only
/register         (auth)/register          UI only
```
Plus three layouts: root (fonts, theme, toaster), `(marketing)` (navbar + footer),
`(auth)` (brand panel + form column).

### Components — 20 domain + 6 primitives
- **layout** — `Navbar`, `Footer`, `MobileNavigation`
- **home** — `HeroSection`, `CategorySection`, `FeaturedListings`, `HowItWorks`, `PromotionalSection`, `TrustSection`
- **shared** — `ListingCard`, `SectionHeading`, `Logo`, `GrabTag`, `ConditionStamp`, `XMark`/`FacebookMark`/`InstagramMark`/`LinkedInMark`
- **auth** — `LoginForm`, `RegisterForm`, `FormField`, `PasswordInput`, `PasswordRequirements`, `AccountTypeSelector`
- **theme** — `ThemeProvider`, `ThemeToggle`
- **ui** — `button`, `input`, `checkbox`, `label`, `sheet`, `sonner`

### Styles
`globals.css` carries the full token set — light + dark, Grabit palette, type
scale, radius, elevation, and the motif utilities (`grab-tag`, `text-overline`,
`bg-grain`, `theme-toggle-face`). This is **complete against docs/04 §2–§4** and
needs no further work.

### Data & lib
`data/categories.ts` (8), `data/listings.ts` (8 featured + 4 hero),
`config/site.ts`, `types/index.ts`, `lib/utils.ts`, `lib/validation.ts`.

### Dependencies
Present: `next` · `react` · `@base-ui/react` · `class-variance-authority` · `cn` ·
`lucide-react` · `motion` *(installed, unused)* · `next-themes` · `shadcn` ·
`sonner` · `tw-animate-css`.

---

## 3. Gaps by document

### docs/04 — UI/UX Design

Tokens, palette, typography, spacing, radius and elevation are **done**. Outstanding:

- [ ] **Motion is installed but never imported** — §8 requires section reveals (`whileInView`), 0.05s stagger on grids, count-up on stat figures, and a fade page transition. None implemented.
- [ ] **Motifs 6 and 7 not built** — Sticky Grab Bar (needs listing detail), Trust Meter (needs review data).
- [ ] **Feedback states absent** (§6.7) — no skeletons, `EmptyState`, `ErrorState`, `LoadingOverlay` or `StatusPanel`.
- [ ] **Responsive table→card engine absent** (§6.5) — blocks all 11 dashboard list pages.
- [ ] Testimonials section missing from the homepage (docs/05 §4, section 6).

Motifs 1–5 (Grab Tag, hard-edge card, lime swash, condition stamp, asymmetric hero) are implemented.

### docs/05 — Page & Route Structure

**Public (7 missing)**
- [ ] `/listings` — Browse, URL-driven filters, sort, pagination *(Challenge 2 surface)*
- [ ] `/listings/[id]` — Listing detail, gallery, sticky grab bar, reviews
- [ ] `/categories` — All categories
- [ ] `/categories/[slug]` — Category page
- [ ] `/about`
- [ ] `/contact`
- [ ] `not-found.tsx` + `/unauthorized` — currently Next's default 404; no 403 page

**Authenticated, non-dashboard (5 missing)**
- [ ] `/become-seller`
- [ ] `/checkout/[listingId]`
- [ ] `/payment/success` · `/payment/fail` · `/payment/cancel`

**Buyer dashboard (7 missing)** — `/dashboard/user` + `orders`, `orders/[id]`, `reviews`, `wishlist`, `become-seller`, `profile`

**Seller dashboard (8 missing)** — `/dashboard/seller` + `listings`, `listings/create`, `listings/[id]/edit`, `sales`, `purchases`, `purchases/[id]`, `profile`

**Admin dashboard (8 missing)** — `/dashboard/admin` + `users`, `sellers`, `listings`, `categories`, `orders`, `transactions`, `reviews`

**Also missing:** the `/dashboard` role-redirect entry point and the §3 route guard matrix (no guards exist — auth is not wired).

### docs/06 — Component Structure

**UI primitives still to add** (`npx shadcn@latest add …`):
`textarea` · `select` · `radio-group` · `switch` · `dialog` · `dropdown-menu` ·
`popover` · `tooltip` · `tabs` · `table` · `badge` · `avatar` · `skeleton` ·
`accordion` · `pagination` · `alert` · `progress` · `separator` · `scroll-area` · `command`

**Highest-leverage domain components missing** — each unblocks many pages:

| Component | Unblocks |
|---|---|
| `DataTable` (+ `mobileCard`) | all 11 dashboard list pages |
| `QueryBoundary`, `EmptyState`, `ErrorState`, skeleton set | every data region in the app |
| `ListingGrid` | Browse, Category, Wishlist, related listings *(currently inline in `FeaturedListings`)* |
| `ListingFilters` + `FilterSheet` + `SortSelect` + `Pagination` | Challenge 2 |
| `StatCard`, `ChartCard`, chart wrappers | all 3 dashboard overviews |
| `OrdersTable`, `OrderDetail`, `OrderTimeline` | 4 order surfaces across 3 roles |
| `StatusBadge` | every table, card and timeline in all dashboards |
| `ConfirmDialog` | every destructive action |
| `DashboardShell` + `DashboardSidebar` + `DashboardHeader` | all 23 dashboard routes |

### docs/15 — Development Roadmap

| Phase | State |
|---|---|
| **P0 Foundation** | ✅ Complete — repo, TS, Tailwind, shadcn, tokens, fonts |
| **P1 Auth & RBAC** | ⚠️ **UI only.** Login/register screens exist; Better Auth, JWT, middleware, guards, `/unauthorized`, 404 and the dashboard shell do not |
| **P2 Catalogue** | ⚠️ Partial — `ListingCard` and the homepage are done; browse, detail, category pages and server-side filtering are not |
| **P3–P8** | ❌ Not started |

**Commit plan drift:** of the 24 planned client commits, roughly 5 are done
(1–3, 5–6, parts of 9–11, 14). The repo currently has **2 commits**, so the
"≥ 20 meaningful client commits" requirement needs the remaining work to land in
appropriately sized commits rather than large batches.

> **Note:** the auth and theme work is presently **uncommitted** in the working
> tree (24 changed/untracked paths). It should land as its own feature commit.

---

## 4. Implementation checklist

Ordered so that each step unblocks the next. Phase labels map to docs/15.

### Step 1 — Primitives & feedback layer *(P2 prerequisite)*
- [ ] Add the 20 missing shadcn primitives listed above
- [ ] Build `EmptyState`, `ErrorState`, `StatusPanel`, `LoadingOverlay`
- [ ] Build the skeleton set: `ListingCardSkeleton`, `ListingDetailSkeleton`, `TableSkeleton`, `StatCardSkeleton`, `ChartSkeleton`, `ProfileSkeleton`, `ReviewSkeleton`
- [ ] Build `QueryBoundary` so the three states are structural, not remembered
- [ ] Extract `ListingGrid` out of `FeaturedListings`

### Step 2 — Error routes *(P1 leftover)*
- [ ] `app/not-found.tsx` with search + popular listings
- [ ] `app/(marketing)/unauthorized/page.tsx`
- [ ] `app/error.tsx`

### Step 3 — Catalogue *(P2)*
- [ ] `ListingFilters`, `FilterSheet`, `ActiveFilterChips`, `SortSelect`, `SearchInput`, `Pagination`
- [ ] `/listings` with filter state in `searchParams`
- [ ] `ImageGallery`, `Lightbox`, `SpecTable`, `SellerCard`, `TrustMeter`, `StickyGrabBar`
- [ ] `/listings/[id]`
- [ ] `/categories`, `/categories/[slug]`, `CategoryBanner`
- [ ] `/about`, `/contact` + `ContactForm`
- [ ] Add sample data: sellers, reviews
- [ ] Homepage testimonials section

### Step 4 — Motion pass *(P2 close-out)*
- [ ] Section reveal, grid stagger, count-up, fade page transition — all honouring `prefers-reduced-motion`

### Step 5 — Dashboard shell *(P3 prerequisite)*
- [ ] `DashboardShell`, `DashboardSidebar`, `DashboardHeader`, `PageHeader`, `Breadcrumb`
- [ ] `DataTable` with column priority + `mobileCard`
- [ ] `StatusBadge`, `RoleBadge`, `UserCell`, `CopyableId`, `ConfirmDialog`
- [ ] `/dashboard` role-redirect stub
- [ ] Add sample data: orders, users, transactions

### Step 6 — Role dashboards *(P3–P5)*
- [ ] Buyer: 7 routes
- [ ] Seller: 8 routes + `ListingForm`, `MultiImageUpload`, pending-seller gate
- [ ] Admin: 8 routes + the five review drawers
- [ ] `OrdersTable`, `OrderDetail`, `OrderTimeline`, `ReviewFormDialog`, `StarRating`, `ReviewItem`, `ReviewSummary`

### Step 7 — Commerce & analytics *(P4, P6)*
- [ ] `/checkout/[listingId]`, `CheckoutSummary`, `ShippingAddressForm`
- [ ] `/payment/success|fail|cancel` + `PaymentSummary`, `PaymentStatusBadge`
- [ ] `StatCard`, `ChartCard`, Recharts wrappers; dashboard charts

### Step 8 — AI assistant *(P7)*
- [ ] `AssistantLauncher`, `AssistantPanel`, message list, typing indicator, error state, grounded suggestion cards

### Dependencies to add when the API work starts *(docs/02 §1)*
`@tanstack/react-query` · `@tanstack/react-table` · `react-hook-form` ·
`@hookform/resolvers` · `zod` · `recharts` · `date-fns` · `better-auth`

---

## 5. Divergences to reconcile

These are deliberate decisions that differ from the docs. Each needs either a
doc update or a code change — they are not defects.

| # | Divergence | Suggested resolution |
|---|---|---|
| 1 | **Dark mode is site-wide.** docs/04 §2.6 scopes it to dashboards as `[R]`. | Update docs/04 §2.6 — site-wide is the better outcome |
| 2 | **Navbar links** are Home · Explore listings · Categories · How it works. docs/04 §6.6 specifies Home · Browse Listings · Categories · About Us · Contact. | Restore About/Contact to the navbar when those pages land |
| 3 | **8 categories** (adds Mobiles, Sports, Others). docs/01 §6.1 lists 6. | Update docs/01 to the 8 shipped categories |
| 4 | **No form library.** docs/02 §1 plans React Hook Form + Zod; auth forms use plain state + `lib/validation.ts`. | Adopt RHF + Zod at the first API-backed form; port `validation.ts` into the shared Zod schema |
| 5 | **`cn` package** instead of `clsx` + `tailwind-merge`. | Harmless — shadcn `base-nova` default. Update docs/02 |
| 6 | **Signal Lime is `brand`, not `accent`**, and `on-brand` / `band` tokens were added for theme-safe contrast. | Add to docs/04 §2 |
| 7 | `client.zip` is untracked in the repo root. | Add to `.gitignore` or delete |

---

## 6. Recommended next step

**Step 1 + Step 2** — the primitives, feedback layer and error routes. They are
small, unblock everything downstream, and close the two P1 leftovers
(`not-found`, `/unauthorized`) that docs/15 marks as mandatory.
