# Grabit — Client

The Next.js frontend for **Grabit.com**, a community marketplace for pre-owned goods.

> **Scope of this build: the homepage only.** Authentication, the API, dashboards, search, wishlist, payments and the AI assistant are documented in [`../docs/`](../docs) but are **not** implemented yet. Buttons and links that point at unbuilt routes are visual placeholders.

---

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 (CSS-first `@theme`) |
| Components | shadcn/ui (`base-nova` style, built on Base UI) |
| Icons | lucide-react, plus four inline social marks |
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
│   ├── layout.tsx        Fonts, metadata, navbar + footer shell, skip link
│   ├── page.tsx          Homepage — composes the six sections
│   ├── globals.css       Grabit design tokens + signature motifs
│   └── icon.svg          Favicon (the bracket mark)
│
├── components/
│   ├── layout/           navbar · footer · mobile-navigation
│   ├── home/             hero · categories · featured · how-it-works
│   │                     promotional · trust
│   ├── shared/           listing-card · section-heading · logo
│   │                     grab-tag · condition-stamp · social-icons
│   └── ui/               shadcn primitives (button, input, sheet)
│
├── config/site.ts        Site metadata and navigation
├── data/                 Static sample listings and categories
├── lib/utils.ts          cn()
└── types/index.ts        Domain types mirroring docs/07-database-design.md
```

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

Search submits nowhere · the wishlist heart does nothing · the newsletter field is interface only · social links point at `#` · `/listings`, `/categories/*`, `/login`, `/register` and `/become-seller` are not built, so those links 404.
