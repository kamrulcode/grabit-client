# Grabit — Client

The Next.js frontend for **Grabit.com**, a community marketplace for pre-owned
goods. It talks to the separate Express API in [`../server`](../server); the
product is specified in [`../docs/`](../docs).

**Not built yet:** checkout, so buyers can't pay from the app (see
[Not implemented](#not-implemented)).

---

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, React Compiler) |
| Language | TypeScript (strict), React 19 |
| Styling | Tailwind CSS 4 (CSS-first `@theme`) |
| Components | shadcn/ui (`base-nova` style, built on Base UI) |
| Sign-in | Better Auth with MongoDB |
| Realtime | `socket.io-client` (messages) |
| Charts | Recharts (admin analytics) |
| Icons, toasts, theme | lucide-react · sonner · next-themes |

---

## Running it

You need the API running and a MongoDB that the API and this app share, as a
replica set (the API uses transactions; Atlas is one).

```bash
npm install
cp .env.local.example .env.local   # then fill it in
npm run dev                        # http://localhost:3000
```

```bash
npm run build     # production build
npm run start     # serve the production build
npm run lint      # eslint
npx tsc --noEmit  # type check (after a build or `npx next typegen`)
```

### Environment

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | The API, including `/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | This app's public origin |
| `BETTER_AUTH_URL` | Must match the API's value exactly: it is the token issuer |
| `BETTER_AUTH_SECRET` | 32 or more random bytes |
| `MONGODB_URI` | Sessions and users |
| `MONGODB_DB_NAME` | Optional. Database to use, whatever the URI names (default `grabit`). Must match the API's |
| `MONGODB_MAX_POOL_SIZE` | Optional. Most connections one instance opens (default 10) |

Everything from `BETTER_AUTH_URL` down is server-only. Anything prefixed `NEXT_PUBLIC_` is inlined
into the browser bundle, so no secret ever gets that prefix. Cloudinary, Gemini,
SMTP and payment credentials belong to the API, not here.

---

## Routes

| Who | Pages |
|---|---|
| Everyone | `/` · `/listings[/id]` · `/categories[/slug]` · `/about` · `/contact` · `/login` · `/register` |
| Signed in | `/become-seller` · `/payment/success\|fail\|cancel` · `/dashboard/orders/:id` (sends you to your view of an order) |
| Buyer | `/dashboard/user` · `orders[/id]` · `messages` · `wishlist` · `notifications` · `become-seller` |
| Seller | `/dashboard/seller` · `listings` (create, edit) · `promotions` · `sales[/id]` · `purchases[/id]` · `messages` · `wishlist` · `notifications` |
| Admin | `/dashboard/admin` · `users` · `sellers` · `listings` · `categories` · `orders` · `transactions` · `reviews` · `notifications` |

## Structure

```
src/
├── app/          (marketing) public shell · (auth) · dashboard/{user,seller,admin} · api/auth
├── components/   one folder per feature; ui/ holds the shadcn primitives,
│                 feedback/ the shared empty, error and loading states
├── lib/          api/ (all API access) · auth · formatting · pure page logic
├── config/       site metadata and navigation
├── data/         category icons and the decorative hero collage
└── proxy.ts      passes the requested path to the dashboard guards
```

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

### Forms

Sign-up asks for at least 6 characters with an uppercase letter, a lowercase
letter, a number and a symbol, shown as a live checklist. Validation lives in
`lib/validation.ts` as pure functions. Errors appear on blur for a touched
field and on submit for all fields.

**Typography** — Bricolage Grotesque (display), Inter (body), JetBrains Mono (all prices and figures).

**Signature motifs** implemented here: the notched **Grab Tag** price chip, the rotated **condition stamp**, the **lime swash** under one hero keyword (once per page), **border-first cards** that only gain a shadow on hover, and the asymmetric hero.

### The equal-height card contract

`ListingCard` enforces it structurally, so every grid is consistent without per-page fixes:
`h-full flex flex-col` · fixed `aspect-[4/3]` media box · `line-clamp-2` on title and description · footer pinned with `mt-auto`.

---

## Authentication

Better Auth runs inside this Next.js app and is the only issuer of sessions and
JWTs; the Express API only verifies them, against the JWKS published here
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
signed-in user to `/login`. Without a reachable database every `/api/auth/*`
request fails.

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

**What it handles:** base URL from env · bearer token + `credentials: "include"` ·
envelope unwrapping · every failure normalised to `ApiError` · 15s timeout ·
one token refresh and retry on 401, then session expiry · `FormData` uploads ·
file downloads (`as: "blob"`) · Next.js `cache`/`next.revalidate` passthrough.
Each resource has a typed service in `services/`.

## Grabit Assistant

The chat launcher (`src/components/ai`) is on every page outside the dashboard.
It calls only `POST /ai/chat`; the Gemini key stays on the server, and product
cards are built from the listings that response returns. The conversation lives
in memory and is cleared on sign-out. The API allows 5 questions an hour for
guests and 20 for signed-in users.

## Wishlist

Signed-in buyers and sellers save listings with the heart
(`src/components/wishlist`); the change shows at once and is undone if the API
refuses. The API writes a price-drop notification when a seller lowers the price
of a saved listing.

## Notifications

Order, payment, seller application, listing, review and promotion updates show
in the header bell and in the notification center of each dashboard
(`src/components/notifications`). The API has no push channel for them, so the
unread count is read on each page, on focus and once a minute; when it rises, a
toast announces the newest one.

The API links order updates to `/dashboard/orders/:id` and listing updates to
`/dashboard/seller/listings/:id`; both are redirect pages here.

**Email.** The API sends some emails itself when SMTP is configured. It offers
no preference settings, so the app has no email settings page.

## Messaging

Buyers and sellers chat at `/dashboard/user/messages` and
`/dashboard/seller/messages` (`src/components/messaging`); **Message seller** on
a listing opens the conversation about it. Messages are sent over REST
(`/conversations`) and delivered over Socket.IO from the same origin as
`NEXT_PUBLIC_API_BASE_URL`, authenticated with the API token. The server only
lets the two participants read a conversation.

While the socket is down, the dashboard says so and polls every 15 seconds.
The API must run as a long-lived process (docs/16), not serverless functions.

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

## Conventions

- **Server Components by default;** client components only where there is interaction.
- **Every section handles its own states:** skeleton while loading, a specific
  empty state, and an error state with retry. `error.tsx` and `loading.tsx`
  cover the routes around them.
- **Real data only.** Nothing is counted, summed or filtered in the browser that
  the API should answer.
- **Links are links:** navigation uses `<Link className={buttonVariants(...)}>`.
- One `h1` per page, a skip link, a visible 2px lime focus ring, and text at
  4.5:1 contrast or better in both themes.
- Remote images are allowed from `images.unsplash.com` and `res.cloudinary.com`.
- `prefers-reduced-motion` disables smooth scrolling and transitions.

---

## Deployment notes

- `src/lib/mongodb.ts` holds the one MongoDB client. Anything that queries
  awaits `connectMongo()` first: the driver's own automatic connect cannot
  recover once a first attempt has failed. Better Auth does this in its
  `before` hook.
- Atlas must allow the host under Network Access. Vercel has no fixed outbound
  IP, so there that means `0.0.0.0/0`; on a VPS, allow the server's address.
- On a VPS run `next start` under a process manager (systemd or pm2), so it is
  restarted if it exits.

- Build with the API reachable: the homepage is prerendered and refreshed every
  5 minutes, so a build without it shows error states until the first refresh.
- Set the API's `CLIENT_ORIGIN` with this app first: payment returns and email
  links use it.
- The API limits each IP address to 300 requests in 15 minutes. Pages rendered
  on this app's server all reach it from one address, so that limit needs
  raising or an exemption for this app before real traffic.

## Not implemented

- **Checkout.** `/checkout/:listingId`, where *Grab it* leads, is a placeholder.
  Orders can only be created through the API, so paid orders and receipts don't
  arise from the app alone.
- Profile settings, the buyer's *My reviews* page, password reset, and terms and
  privacy pages.
- The contact form validates, then says the message was not sent; the contact
  address is a `.example` placeholder in `src/config/site.ts`.
- Newsletter sign-up is disabled, and the social links point at `#`.
- The API cannot reinstate a suspended seller or take a category image from an
  admin, so neither is offered. Bulk approval and CSV export are not built.
