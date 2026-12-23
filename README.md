# Grabit — Client

The Next.js frontend for **Grabit.com**, a community marketplace for pre-owned goods.

> **Scope of this build:** homepage, browse, category and listing detail pages, About, Contact, sign-in and
> sign-up with Better Auth, role-guarded dashboards with the buyer overview and orders,
> the seller application,
> seller listing management, seller sales and purchases, the admin analytics overview and management pages,
> the Grabit Assistant chat, and a light/dark theme. Checkout, payments and the other dashboard pages are
> specified in
> [`../docs/`](../docs) but not built yet.

---

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 (CSS-first `@theme`) |
| Components | shadcn/ui (`base-nova` style, built on Base UI) |
| Icons | lucide-react, plus four inline social marks |
| Theming | `next-themes` (class strategy) + CSS variables |
| Toasts | `sonner` (via shadcn) |
| Animation | `motion` — installed for later phases, **not used yet** |

---

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
npx tsc --noEmit  # type check
```

No environment variables are required yet — the homepage runs entirely on static sample data.

---

## Structure

```
src/
├── app/
│   ├── layout.tsx        Root: fonts, ThemeProvider, Toaster, skip link
│   ├── globals.css       Light + dark tokens, signature motifs
│   ├── icon.svg          Favicon (the bracket mark)
│   ├── (marketing)/      Public shell — navbar + footer
│   │   ├── layout.tsx
│   │   └── page.tsx      Homepage — composes the six sections
│   └── (auth)/           Auth shell — brand panel + form column
│       ├── layout.tsx
│       ├── login/page.tsx
│       └── register/page.tsx
│
├── components/
│   ├── layout/           navbar · footer · mobile-navigation
│   ├── home/             hero · categories · featured · how-it-works
│   │                     promotional · trust
│   ├── auth/             login-form · register-form · form-field
│   │                     password-input · password-requirements
│   │                     account-type-selector
│   ├── theme/            theme-provider · theme-toggle
│   ├── shared/           listing-card · section-heading · logo
│   │                     grab-tag · condition-stamp · social-icons
│   └── ui/               shadcn primitives
│
├── config/site.ts        Site metadata and navigation
├── data/                 Static sample listings and categories
├── lib/
│   ├── api/              Centralised API layer (see below)
│   ├── env.ts            Client-safe environment config
│   ├── format.ts         Money and relative-time formatting
│   ├── utils.ts          cn()
│   └── validation.ts     Pure auth validation rules
└── types/index.ts        Domain types mirroring docs/07-database-design.md
```

The homepage moved into the `(marketing)` route group so the auth pages can use
their own shell. Its URL is unchanged (`/`) and its content is untouched — only
the navbar/footer wiring moved from the root layout into the group layout.

**Sample data lives in `src/data/` only.** No component hard-codes product content, so swapping in the real API later means changing the data source, not the UI.

---

## Design system

Tokens come from [`../docs/04-ui-ux-design.md`](../docs/04-ui-ux-design.md) and are declared once in `globals.css`. shadcn's semantic slots (`--primary`, `--background`, `--muted`, …) are mapped onto the Grabit palette, so every shadcn component inherits the brand without per-usage overrides.

| Token | Value | Role |
|---|---|---|
| `--color-ink` | `#101418` | Text, dark surfaces, borders |
| `--color-paper` | `#FBFAF7` | Page background (warm, never pure white) |
| `--color-surface` | `#FFFFFF` | Card surface |
| `--primary` | `#0F6E4C` | Grab Green — actions, links, brand |
| `--color-brand` | `#D7F27A` | Signal Lime — CTA highlight, focus ring, accents |
| `--color-clay-700` | `#A8452A` | Condition stamps |
| `--color-line` | `#E3DED3` | Hairline borders |

> **Naming note:** Signal Lime is exposed as `brand`, not `accent`. shadcn already uses `accent` for its subtle hover surface, and hijacking it would make every ghost button turn lime.

### Light and dark

Every colour is a CSS variable declared in `:root` and `.dark`; `@theme inline`
only *references* them. One block of overrides therefore re-themes the whole
site, shadcn components included.

| | Light | Dark |
|---|---|---|
| Page (`paper`) | `#FBFAF7` | `#101519` |
| Card (`surface`) | `#FFFFFF` | `#171D23` |
| Text (`ink`) | `#101418` | `#F1EFE9` |
| Primary | `#0F6E4C` | `#42AE83` |
| Primary text on button | white | `#08140F` |
| Border (`line`) | `#E3DED3` | `#2A333B` |

Two tokens deliberately **do not** follow the theme:

- **`on-brand`** (`#101418`) — text that sits on Signal Lime. Lime stays light in
  both themes, so its foreground must stay dark; letting it follow `ink` would
  put white on lime at 1.1:1.
- **`band` / `band-foreground`** — the intentionally dark sections (footer, seller
  promo, auth brand panel). In dark mode the band *lifts* slightly off the page
  instead of inverting to white.

Theme behaviour: `next-themes` with `attribute="class"`, system preference by
default, stored under `grabit-theme`. `disableTransitionOnChange` is **not** set —
flash prevention comes from the blocking script next-themes injects before paint,
so colours are free to transition (220ms, colour properties only, disabled under
`prefers-reduced-motion`).

### Theme toggle

`components/theme/theme-toggle.tsx` is a sun↔moon morph: the sun spins out and
shrinks while the moon swings in, with the sun's rays retracting on a stagger.
The visual state is driven entirely by CSS `dark:` variants rather than React
state, so server and client render identical markup — **no `mounted` guard and no
hydration mismatch**. The accessible label is swapped the same way.

### Auth pages

`/login` and `/register` are frontend only. Validation lives in
`lib/validation.ts` as pure functions — no form library, since two forms do not
justify the dependency; React Hook Form and Zod arrive with the API, as
`docs/02-tech-stack.md` plans.

Password rules (sign-up): at least 6 characters, one uppercase, one lowercase,
one number, one special character — shown as a live checklist with a strength
meter. Errors appear on blur for a touched field and on submit for all fields.
Submitting a valid form shows a toast that states plainly that authentication is
not connected.

**Typography** — Bricolage Grotesque (display), Inter (body), JetBrains Mono (all prices and figures).

**Signature motifs** implemented here: the notched **Grab Tag** price chip, the rotated **condition stamp**, the **lime swash** under one hero keyword (once per page), **border-first cards** that only gain a shadow on hover, and the asymmetric hero.

### The equal-height card contract

`ListingCard` enforces it structurally, so every grid is consistent without per-page fixes:
`h-full flex flex-col` · fixed `aspect-[4/3]` media box · `line-clamp-2` on title and description · footer pinned with `mt-auto`.

---

## Authentication

Better Auth runs inside this Next.js app and is the only issuer of sessions and
JWTs; the Express API will be a pure verifier against the JWKS published here
(docs/09).

| File | Role |
|---|---|
| `lib/auth.ts` | Server config — MongoDB adapter, user model, session, JWT plugin, hooks |
| `lib/auth-hooks.ts` | Pure policy: password floor, sign-up role assignment |
| `lib/auth-client.ts` | Browser client — `signIn` / `signUp` / `signOut` / `useSession` |
| `lib/auth-routing.ts` | Post-auth destination + open-redirect guard for `?next=` |
| `app/api/auth/[...all]/route.ts` | The Better Auth handler |
| `components/auth/auth-nav-actions.tsx` | Session-aware header actions |
| `components/auth/sign-out-button.tsx` | Server-side sign-out |

**Buyer vs seller.** `role`, `sellerStatus` and `isBanned` are declared
`input: false`, so the browser can never name a role. The register form sends
only business fields; a `databaseHooks.user.create.before` hook infers seller
intent from them and the *server* decides what it means. The only reachable
outcomes are a buyer and a **pending** seller.

**Password policy.** The server floor is docs/09 §4.2 — 6+ characters with one
uppercase and one lowercase — enforced in a `hooks.before` middleware on
`/sign-up/email`. The register form is deliberately stricter (it also asks for a
digit and a symbol); the client may be stricter, never looser.

**Session.** 7-day expiry refreshed daily, carried in an httpOnly cookie. Guards
resolve on the server before HTML streams, so a refresh never bounces a
signed-in user to `/login`. `/dashboard` is session-protected; `/login` and
`/register` are guest-only.

### Local setup

Better Auth needs a database. Copy `.env.local.example` to `.env.local` and
point `MONGODB_URI` at a MongoDB you control (Atlas free tier is fine):

```
MONGODB_URI=mongodb+srv://…
BETTER_AUTH_SECRET=<32+ random bytes>
BETTER_AUTH_URL=http://localhost:3000
```

Without a reachable database every `/api/auth/*` request returns 500.

## API layer

`src/lib/api/` is the only place in the client that talks to the Express API.
Nothing else should call `fetch` against it.

```ts
import { api, listingsService, ApiError, toUserMessage } from "@/lib/api";

// Typed service
const { data, meta } = await listingsService.browse({
  search: "iphone",
  condition: ["used", "like-new"],
  maxPrice: 30000,
  sort: "price-asc",
  page: 1,
});

// Or the verb helpers directly
const me = await api.get<User>("/users/me");

// Errors are always ApiError
try {
  await listingsService.create(input);
} catch (error) {
  if (error instanceof ApiError && error.isValidationError) {
    setFieldErrors(error.fieldErrors); // { price: "Price must be greater than 0" }
  }
  toast.error(toUserMessage(error));
}
```

| File | Role |
|---|---|
| `client.ts` | `apiRequest` / `apiFetch` / `apiList` + the `api.*` verb helpers, query-string builder |
| `types.ts` | The `{ success, message, data, meta }` envelope, pagination, request options |
| `errors.ts` | `ApiError` with `isUnauthorized`/`isConflict`/`fieldErrors`, plus `toUserMessage` |
| `token.ts` | In-memory access token, mint-on-demand, de-duplicated |
| `endpoints.ts` | Every documented path from docs/08 §16, in one map |
| `services/resource.ts` | `createResourceService` — list/get/create/update/remove for any collection |
| `services/listings.ts` | Typed browse filters (Challenge 2) + wire→UI mapper |
| `services/categories.ts` | Typed category service + mapper |

**What it handles:** base URL from env · bearer token + `credentials: "include"` ·
envelope unwrapping · every failure normalised to `ApiError` · 15s timeout ·
one token refresh and retry on 401, then session-expiry · `FormData` passthrough
for uploads · Next.js `cache`/`next.revalidate` passthrough for Server Components.

**Auth is not wired up yet.** Better Auth is not installed, so `getAccessToken()`
resolves to `null` and requests go out unauthenticated. `setTokenProvider()` and
`setSessionExpiredHandler()` are the two seams that make Phase 1 a one-file change.

### Environment

Copy `.env.local.example` to `.env.local`. Only two variables are needed today:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Secrets never live in this app's public config.** Anything prefixed
> `NEXT_PUBLIC_` is inlined into the browser bundle. `MONGODB_URI`,
> `BETTER_AUTH_SECRET`, `CLOUDINARY_API_SECRET`, `GEMINI_API_KEY` and the
> gateway credentials belong to the Express server. `src/lib/env.ts` reads
> `NEXT_PUBLIC_*` keys only, and carries that contract as a comment.

## Grabit Assistant

The chat launcher (`src/components/ai`) is on every page outside the dashboard.
It calls only `POST /ai/chat`; the Gemini key stays on the server, and product
cards are built from the listings that response returns. The conversation lives
in memory and is cleared on sign-out. The API allows 5 questions an hour for
guests and 20 for signed-in users.

## Wishlist and notifications

Signed-in buyers and sellers save listings with the heart
(`src/components/wishlist`); the change shows at once and is undone if the API
refuses. Saved listings are at `/dashboard/user/wishlist` and
`/dashboard/seller/wishlist`.

The API writes a price-drop notification when a seller lowers the price of a
saved listing. The bell reads them through the docs/08 §11 routes, marks them
read, and refreshes the count on navigation and window focus.

## Messaging

Buyers and sellers chat at `/dashboard/user/messages` and
`/dashboard/seller/messages` (`src/components/messaging`); **Message seller** on
a listing opens the conversation about it. Messages are sent over REST
(`/conversations`) and delivered over Socket.IO from the same origin as
`NEXT_PUBLIC_API_BASE_URL`, authenticated with the API token. The server only
lets the two participants read a conversation.

While the socket is down, the dashboard says so and polls every 15 seconds.
The API must run as a long-lived process (docs/16), not serverless functions.

## Conventions

- **Server Components by default.** The only client component is `mobile-navigation.tsx`, which owns the drawer's open state.
- **Links are links.** CTAs that navigate use `<Link className={buttonVariants(...)}>` rather than a Button rendering an anchor, so they keep link semantics instead of `role="button"`.
- Remote images are allowed from `images.unsplash.com` and `res.cloudinary.com` (`next.config.ts`).
- Focus is visible everywhere: a 2px lime ring at 2px offset.
- `prefers-reduced-motion` disables smooth scrolling and transitions.

## Featured listings and receipts

Sellers promote an approved listing at `/dashboard/seller/promotions`
(`POST /promotions`, then the SSLCommerz page). The API has no route for the
plan prices, so `PROMOTION_PLANS` in `lib/api/services/promotions.ts` mirrors
the server's; change both together. If the server charges something else, the
seller is told before leaving for the gateway.

The gateway returns through the API to `/payment/success`, `/payment/fail` or
`/payment/cancel` on the first `CLIENT_ORIGIN` of the server. Those pages read
the order or promotion back from the API and never trust the URL.

A paid order offers *Receipt*: a preview of the API's PDF invoice and a
download. Browsers without a built-in PDF viewer get the download only.

---

## Not implemented

The buyer and admin dashboards read their figures from the API's analytics
routes; nothing is counted or summed in the browser.

The admin management pages (users, sellers, listings, categories, orders,
transactions, reviews) filter and page through the API. The API cannot
reinstate a suspended seller or take a category image from an admin, so
neither is offered; bulk approval and CSV export are not built.

The order pages (buyer and seller) use the API's order, review and receipt
routes.

The contact form is **interface only** (docs/05 §10): it validates, then says the
message was not sent. The contact address is a `.example` placeholder in
`src/config/site.ts`.

The Express API is not part of this app: listings, categories and reviews load
from `NEXT_PUBLIC_API_BASE_URL`, and show error states when nothing answers.

The newsletter field is interface only · social
links point at `#` · *Forgot password* is a UI link only · `/checkout/*` (where
*Grab it* leads), the other dashboard sub-pages,
`/terms` and `/forgot-password` are not built, so those links 404.
