# Grabit — Client

The Next.js frontend for **Grabit.com**, a community marketplace for pre-owned goods.

> **Scope of this build: the homepage plus the sign-in and sign-up screens, and a site-wide light/dark theme.** The auth pages are **UI only** — they validate input and show a toast, and nothing more. Real authentication, the API, dashboards, search, wishlist, payments and the AI assistant are documented in [`../docs/`](../docs) but are **not** implemented. Buttons and links that point at unbuilt routes are visual placeholders.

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

## Conventions

- **Server Components by default.** The only client component is `mobile-navigation.tsx`, which owns the drawer's open state.
- **Links are links.** CTAs that navigate use `<Link className={buttonVariants(...)}>` rather than a Button rendering an anchor, so they keep link semantics instead of `role="button"`.
- Remote images are allowed from `images.unsplash.com` and `res.cloudinary.com` (`next.config.ts`).
- Focus is visible everywhere: a 2px lime ring at 2px offset.
- `prefers-reduced-motion` disables smooth scrolling and transitions.

---

## Not implemented

**No authentication of any kind.** No Better Auth, no API calls, no JWT, no
sessions, no email verification — the auth forms validate input and show a toast,
nothing else.

Search submits nowhere · the wishlist heart does nothing · the newsletter field is
interface only · social links point at `#` · *Forgot password* is a UI link only ·
*Remember me* is not persisted · `/listings`, `/categories/*`, `/become-seller`,
`/terms` and `/forgot-password` are not built, so those links 404.
