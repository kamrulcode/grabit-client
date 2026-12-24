# 🛍️ Grabit — Community Marketplace

<p align="center">
  <strong>A smarter way to give pre-owned goods a second life.</strong>
  <br />
  Discover, buy, sell, and connect through a community-powered marketplace.
  <br /><br />
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Status-In_Development-orange" />
</p>

---

## 📖 About Grabit

**Grabit** is a community-driven marketplace built for buying and selling pre-owned goods.

The platform connects buyers and sellers through a modern, user-friendly experience, making it easier to discover products, communicate with sellers, manage listings, and track marketplace activity.

The frontend is built with **Next.js 16, React 19, and TypeScript**, communicating with a separate Express.js API.

> **Current limitation:** Checkout and buyer-side payment initiation are not implemented yet. See [Not Implemented](#-not-implemented).

---

## 📑 Table of Contents

- [About Grabit](#-about-grabit)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Project Structure](#-project-structure)
- [Application Routes](#-application-routes)
- [Design System](#-design-system)
- [Authentication](#-authentication)
- [API Architecture](#-api-architecture)
- [Grabit AI Assistant](#-grabit-ai-assistant)
- [Wishlist](#-wishlist)
- [Notifications](#-notifications)
- [Real-Time Messaging](#-real-time-messaging)
- [Featured Listings & Receipts](#-featured-listings--receipts)
- [Development Conventions](#-development-conventions)
- [Deployment](#-deployment)
- [Not Implemented](#-not-implemented)

---

## 🚀 Tech Stack

| Category                | Technology                     |
| ----------------------- | ------------------------------ |
| Framework               | Next.js 16 (App Router)        |
| Bundler                 | Turbopack                      |
| Compiler                | React Compiler                 |
| Language                | TypeScript (Strict Mode)       |
| UI Library              | React 19                       |
| Styling                 | Tailwind CSS 4                 |
| Components              | shadcn/ui (base-nova, Base UI) |
| Authentication          | Better Auth                    |
| Database                | MongoDB                        |
| Real-Time Communication | Socket.IO Client               |
| Charts & Analytics      | Recharts                       |
| Icons                   | Lucide React                   |
| Notifications           | Sonner                         |
| Theme Management        | next-themes                    |

---

## ⚙️ Getting Started

Follow these instructions to run the Grabit frontend locally.

### Prerequisites

Make sure you have:

- Node.js installed.
- npm installed.
- MongoDB configured as a replica set (MongoDB Atlas is recommended).
- The Grabit Express API running.
- Both applications connected to the same MongoDB database.

**Important:** The API uses MongoDB transactions, so a replica set is required.

### 1. Clone the repository

```bash
git clone <repository-url>
cd client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Update `.env.local` with your configuration.

### 4. Start the development server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### Available Scripts

| Command            | Description                  |
| ------------------ | ---------------------------- |
| `npm run dev`      | Start development server     |
| `npm run build`    | Create production build      |
| `npm run start`    | Start production server      |
| `npm run lint`     | Run ESLint                   |
| `npx tsc --noEmit` | Run TypeScript checks        |
| `npx next typegen` | Generate Next.js route types |

---

## 🔐 Environment Variables

Create a `.env.local` file in the project root.

| Variable                   | Description                                               |
| -------------------------- | --------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | Express API base URL, including `/api/v1`                 |
| `NEXT_PUBLIC_SITE_URL`     | Public URL of the frontend                                |
| `BETTER_AUTH_URL`          | Better Auth URL; must exactly match the API configuration |
| `BETTER_AUTH_SECRET`       | Secret containing at least 32 random bytes                |
| `MONGODB_URI`              | MongoDB connection string                                 |
| `MONGODB_DB_NAME`          | Optional database name (default: `grabit`)                |
| `MONGODB_MAX_POOL_SIZE`    | Optional MongoDB connection pool limit (default: `10`)    |

### Environment Variable Security

- Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.
- Never expose secrets through `NEXT_PUBLIC_` variables.
- `BETTER_AUTH_SECRET`, `MONGODB_URI`, and other server-side credentials must remain private.
- Cloudinary, Gemini, SMTP, and payment credentials belong to the Express API, not the frontend.

---

## 📁 Project Structure

```text
src/
├── app/
│   ├── (marketing)/       # Public website and marketing pages
│   ├── (auth)/             # Authentication pages
│   ├── dashboard/
│   │   ├── user/           # Buyer dashboard
│   │   ├── seller/         # Seller dashboard
│   │   └── admin/          # Admin dashboard
│   └── api/
│       └── auth/           # Better Auth API handler
│
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── feedback/           # Loading, empty and error states
│   └── ...                 # Feature-specific components
│
├── lib/
│   ├── api/                # API client and services
│   ├── auth/               # Authentication utilities
│   ├── formatting/         # Formatting helpers
│   └── ...                 # Shared application logic
│
├── config/                 # Site metadata and navigation
├── data/                   # Category icons and hero artwork
└── proxy.ts                # Dashboard route protection
```

---

## 🗺️ Application Routes

Grabit provides different experiences depending on the user's role.

| Access        | Routes                                                                  |
| ------------- | ----------------------------------------------------------------------- |
| Public        | `/`, `/listings`, `/listings/[id]`, `/categories`, `/categories/[slug]` |
| Public        | `/about`, `/contact`, `/login`, `/register`                             |
| Authenticated | `/become-seller`                                                        |
| Authenticated | `/payment/success`, `/payment/fail`, `/payment/cancel`                  |
| Authenticated | `/dashboard/orders/:id`                                                 |

### 👤 Buyer Dashboard

```text
/dashboard/user
/dashboard/user/orders
/dashboard/user/orders/[id]
/dashboard/user/messages
/dashboard/user/wishlist
/dashboard/user/notifications
```

Buyers can browse listings, manage orders, communicate with sellers, save products, and receive notifications.

### 🏪 Seller Dashboard

```text
/dashboard/seller
/dashboard/seller/listings
/dashboard/seller/promotions
/dashboard/seller/sales
/dashboard/seller/purchases
/dashboard/seller/messages
/dashboard/seller/wishlist
/dashboard/seller/notifications
```

Sellers can manage product listings, promote approved products, track sales and purchases, and communicate with buyers.

### 🛡️ Admin Dashboard

```text
/dashboard/admin
/dashboard/admin/users
/dashboard/admin/sellers
/dashboard/admin/listings
/dashboard/admin/categories
/dashboard/admin/orders
/dashboard/admin/transactions
/dashboard/admin/reviews
/dashboard/admin/notifications
```

Administrators can manage users, sellers, listings, categories, orders, transactions, reviews, and notifications.

---

## 🎨 Design System

Grabit follows a consistent design system documented in:

`../docs/04-ui-ux-design.md`

The design system uses CSS variables and Tailwind CSS 4's CSS-first `@theme` configuration.

### Brand Colors

| Token       | Color     | Purpose                          |
| ----------- | --------- | -------------------------------- |
| Ink         | `#101418` | Primary text and dark surfaces   |
| Paper       | `#FBFAF7` | Warm page background             |
| Surface     | `#FFFFFF` | Card backgrounds                 |
| Primary     | `#0F6E4C` | Brand color, buttons and links   |
| Signal Lime | `#D7F27A` | CTA highlights and focus accents |
| Clay        | `#A8452A` | Product condition stamps         |
| Line        | `#E3DED3` | Borders and dividers             |

### 🌗 Light & Dark Mode

Both themes are supported through CSS variables declared in `:root` and `.dark`.

| Element             | Light Mode | Dark Mode |
| ------------------- | ---------- | --------- |
| Page                | `#FBFAF7`  | `#101519` |
| Card                | `#FFFFFF`  | `#171D23` |
| Text                | `#101418`  | `#F1EFE9` |
| Primary             | `#0F6E4C`  | `#42AE83` |
| Primary Button Text | White      | `#08140F` |
| Border              | `#E3DED3`  | `#2A333B` |

**Theme implementation:**

- Powered by `next-themes`.
- Uses `attribute="class"`.
- Defaults to the system theme.
- Stores preference under `grabit-theme`.
- Supports smooth color transitions (220ms).
- Respects `prefers-reduced-motion`.

Two tokens intentionally remain independent of the theme:

- `on-brand`: `#101418` — ensures readable text on Signal Lime.
- `band` / `band-foreground` — maintain intentionally dark sections such as the footer, seller promotion, and authentication brand panel.

### 🌓 Theme Toggle

Location: `components/theme/theme-toggle.tsx`

The theme toggle features an animated sun-to-moon transition.

- The sun spins out and shrinks.
- The moon swings into view.
- Sun rays retract with staggered animation.
- CSS `dark:` variants control the visual state.
- No React mounted-state guard is needed.
- Avoids hydration mismatches.

### ✍️ Typography

| Font                | Usage                        |
| ------------------- | ---------------------------- |
| Bricolage Grotesque | Display headings             |
| Inter               | Body text                    |
| JetBrains Mono      | Prices and numerical figures |

### ✨ Signature UI Elements

Grabit uses several distinctive design elements:

- **Grab Tag:** Notched price chips.
- **Condition Stamp:** Rotated product condition labels.
- **Lime Swash:** Highlight underneath a hero keyword.
- **Border-First Cards:** Cards gain shadows only on hover.
- **Asymmetric Hero:** An intentionally unbalanced hero layout.

### 📐 Equal-Height Listing Cards

`ListingCard` enforces a consistent layout across all product grids.

Implementation rules:

- `h-full flex flex-col`
- Fixed `aspect-[4/3]` media container.
- `line-clamp-2` for titles and descriptions.
- `mt-auto` pins the footer to the bottom.

This ensures consistent card heights without page-specific adjustments.

### 📝 Form Validation

Sign-up password requirements:

- Minimum 6 characters.
- At least one uppercase letter.
- At least one lowercase letter.
- At least one number.
- At least one special character.

Validation is implemented as pure functions in:

`lib/validation.ts`

Errors appear on blur for touched fields and on submission for all fields.

---

## 🔑 Authentication

Grabit uses **Better Auth** for authentication, sessions, and JWT issuance.

Better Auth runs inside the Next.js application, while the Express API verifies JWTs using the JWKS endpoint published by the frontend.

### Authentication Architecture

| File                                   | Responsibility                                                        |
| -------------------------------------- | --------------------------------------------------------------------- |
| `lib/auth.ts`                          | Server configuration, MongoDB adapter, sessions, JWT plugin and hooks |
| `lib/auth-hooks.ts`                    | Password policy and sign-up role assignment                           |
| `lib/auth-client.ts`                   | Browser authentication client                                         |
| `lib/auth-routing.ts`                  | Post-auth redirects and open-redirect protection                      |
| `app/api/auth/[...all]/route.ts`       | Better Auth API handler                                               |
| `components/auth/auth-nav-actions.tsx` | Session-aware navigation actions                                      |
| `components/auth/sign-out-button.tsx`  | Sign-out functionality                                                |

### 👥 Buyer vs Seller

The application supports buyer and seller accounts.

The following fields are declared `input: false`:

- `role`
- `sellerStatus`
- `isBanned`

The browser cannot assign its own role.

Instead, a server-side `databaseHooks.user.create.before` hook determines seller intent from the submitted business information.

Possible registration outcomes:

- Buyer account.
- Pending seller account.

### 🔒 Password Policy

The server enforces the policy documented in `docs/09` §4.2:

- Minimum 6 characters.
- One uppercase letter.
- One lowercase letter.

Enforcement happens through Better Auth's `hooks.before` middleware on `/sign-up/email`.

The frontend intentionally enforces a stricter policy by additionally requiring a digit and a symbol.

### 🍪 Session Management

- Session expiration: 7 days.
- Session refresh: Daily.
- Session storage: HTTP-only cookie.
- Dashboard guards: Server-side.
- Authentication requires a reachable MongoDB database.

The server resolves authentication guards before HTML streams, preventing unnecessary redirects of authenticated users to the login page.

---

## 🔌 API Architecture

All communication with the Express API must go through:

`src/lib/api/`

No other application module should directly call `fetch` against the Express API.

### Usage Example

```ts
import { api, listingsService, ApiError, toUserMessage } from "@/lib/api";

// Browse listings using typed filters
const { data, meta } = await listingsService.browse({
  search: "iphone",
  condition: ["used", "like-new"],
  maxPrice: 30000,
  sort: "price-asc",
  page: 1,
});

// Direct API request
const me = await api.get<User>("/users/me");

// Handle API errors
try {
  await listingsService.create(input);
} catch (error) {
  if (error instanceof ApiError && error.isValidationError) {
    setFieldErrors(error.fieldErrors);
  }

  toast.error(toUserMessage(error));
}
```

### API Layer Structure

| File                     | Responsibility                                            |
| ------------------------ | --------------------------------------------------------- |
| `client.ts`              | API requests, HTTP helpers and query-string builder       |
| `types.ts`               | API response envelope, pagination and request options     |
| `errors.ts`              | ApiError, error classification and user-friendly messages |
| `token.ts`               | In-memory access token and de-duplicated token creation   |
| `endpoints.ts`           | Centralized API endpoint definitions                      |
| `services/resource.ts`   | Generic CRUD service factory                              |
| `services/listings.ts`   | Listing filters and API-to-UI mapping                     |
| `services/categories.ts` | Category service and data mapping                         |
| `services/promotions.ts` | Promotion plan configuration                              |

### API Client Features

The API layer handles:

- Environment-based API configuration.
- Bearer token authentication.
- `credentials: "include"`.
- API response envelope unwrapping.
- Standardized `ApiError` handling.
- 15-second request timeout.
- One token refresh and retry after a 401 response.
- Session expiration handling.
- FormData uploads.
- Blob-based file downloads.
- Next.js `cache` and `next.revalidate` support for Server Components.

---

## 🤖 Grabit AI Assistant

Grabit includes an AI-powered shopping assistant.

**Location:** `src/components/ai`

### Features

- Available across pages outside the dashboard.
- Helps users discover relevant products.
- Uses product listings returned by the API.
- Displays product cards inside conversations.
- Powered by Gemini through the Express API.

### API Integration

The assistant calls:

```http
POST /ai/chat
```

The Gemini API key stays on the server and is never exposed to the frontend.

### Usage Limits

| User Type      | Questions   |
| -------------- | ----------- |
| Guest          | 5 per hour  |
| Signed-in User | 20 per hour |

Conversations are stored in memory and cleared when the user signs out.

---

## ❤️ Wishlist

Buyers and sellers can save listings through the wishlist feature.

**Location:** `src/components/wishlist`

### Features

- Save and remove listings.
- Immediate UI updates.
- Optimistic updates.
- Automatic rollback if the API rejects a change.
- Price-drop notifications.

When a seller reduces the price of a saved listing, the API generates a notification for users who have added it to their wishlist.

---

## 🔔 Notifications

Grabit provides a centralized notification system for marketplace activities.

**Location:** `src/components/notifications`

### Supported Notification Types

- Order updates.
- Payment updates.
- Seller applications.
- Listing updates.
- Review updates.
- Promotion updates.

### Notification Behavior

Notifications appear in:

- Header notification bell.
- Buyer dashboard notification center.
- Seller dashboard notification center.
- Admin dashboard notification center.

The API does not currently provide a push channel for notifications.

Instead, unread counts are refreshed:

- When a page loads.
- When the browser tab receives focus.
- Once every minute.

When the unread count increases, a toast announces the newest notification.

### Notification Redirects

| Notification    | Destination                      |
| --------------- | -------------------------------- |
| Order updates   | `/dashboard/orders/:id`          |
| Listing updates | `/dashboard/seller/listings/:id` |

Both destinations are redirect pages handled by the frontend.

**Email:** The API sends certain emails when SMTP is configured. Since the API does not expose email preference settings, the frontend does not provide an email settings page.

---

## 💬 Real-Time Messaging

Buyers and sellers can communicate through integrated messaging.

**Location:** `src/components/messaging`

### Features

- Buyer-to-seller conversations.
- Listing-specific conversations.
- REST-based message sending.
- Real-time message delivery.
- Socket.IO integration.
- Connection status indicators.
- Automatic polling fallback.

### API Integration

Messages are sent through:

```http
/conversations
```

Real-time delivery uses Socket.IO.

The connection:

- Uses the same origin as `NEXT_PUBLIC_API_BASE_URL`.
- Authenticates using the API access token.
- Restricts conversation access to the two participants.

### Connection Fallback

If the Socket.IO connection becomes unavailable:

- The dashboard displays the disconnected state.
- The application falls back to polling.
- Messages are refreshed every 15 seconds.

> **Deployment requirement:** The Express API must run as a long-lived process. Serverless deployment is not supported for its Socket.IO functionality. See `docs/16`.

---

## ⭐ Featured Listings & Receipts

### Featured Listings

Sellers can promote approved listings through:

`/dashboard/seller/promotions`

The frontend sends:

```http
POST /promotions
```

After creating a promotion, the seller is redirected to the SSLCommerz payment gateway.

### Promotion Plans

Promotion prices are maintained in:

`lib/api/services/promotions.ts`

The API does not expose an endpoint for promotion plan pricing.

Therefore, `PROMOTION_PLANS` in the frontend mirrors the server configuration.

**Important:** Both configurations must be updated together.

If the server charges a different amount, the frontend informs the seller before redirecting to the payment gateway.

### Payment Return Pages

The gateway returns through the API to one of these frontend routes:

```text
/payment/success
/payment/fail
/payment/cancel
```

The API uses the first configured `CLIENT_ORIGIN` as the return destination.

These pages retrieve order or promotion information directly from the API rather than trusting URL parameters.

### 🧾 Receipts

Paid orders provide a receipt feature.

- PDF invoice preview.
- PDF invoice download.
- Download-only fallback for browsers without a built-in PDF viewer.

---

## 🧩 Development Conventions

The project follows consistent development practices to keep the application maintainable and reliable.

| Convention        | Description                                          |
| ----------------- | ---------------------------------------------------- |
| Server Components | Default rendering strategy                           |
| Client Components | Used only when interaction is required               |
| Loading States    | Every section handles its own loading state          |
| Empty States      | Context-specific empty messages                      |
| Error States      | Clear error messages with retry functionality        |
| Route Handling    | `error.tsx` and `loading.tsx` for route-level states |
| Real Data         | The API handles counting, filtering and aggregation  |
| Navigation        | Next.js `<Link>` components                          |
| Accessibility     | One H1 per page and a skip link                      |
| Focus             | Visible 2px lime focus ring                          |
| Contrast          | Minimum 4.5:1 text contrast in both themes           |
| Motion            | Respects `prefers-reduced-motion`                    |

### Remote Images

Allowed remote image hosts:

- `images.unsplash.com`
- `res.cloudinary.com`

### Navigation

Navigation uses Next.js Link components:

```tsx
<Link className={buttonVariants({ variant: "default" })} href="/listings">
  Browse Listings
</Link>
```

---

## 🚢 Deployment

Grabit can be deployed on Vercel or a VPS.

### MongoDB Configuration

The MongoDB client is managed through:

`src/lib/mongodb.ts`

The application uses one shared MongoDB client.

Any code that queries MongoDB must await:

```ts
await connectMongo();
```

This is important because the MongoDB driver's automatic connection cannot recover after an initial failed connection attempt.

Better Auth handles this through its `before` hook.

### MongoDB Atlas Network Access

MongoDB Atlas must allow connections from the deployment host.

**Vercel:**

Vercel does not provide a fixed outbound IP by default. The documented configuration uses:

```text
0.0.0.0/0
```

This allows connections from all IP addresses, so use appropriate database credentials and security controls. Prefer fixed egress IP restrictions when available.

**VPS:**

Allow the VPS server's public IP address.

### Production Build

The homepage is prerendered and refreshed every five minutes.

Build the frontend while the Express API is reachable.

Otherwise, the homepage may initially display error states until the next refresh.

### API Configuration

Set the frontend origin as the first `CLIENT_ORIGIN` in the API configuration.

This is important because:

- Payment returns use this origin.
- Email links use this origin.

### Rate Limiting

The Express API currently limits each IP address to:

```text
300 requests / 15 minutes
```

Requests rendered on the Next.js server reach the API from the same server address.

Before handling real traffic, increase the limit or configure an appropriate exemption for the frontend server.

### VPS Process Management

On a VPS, run Next.js using a process manager such as:

- PM2
- systemd

This ensures the application restarts if the process exits.

---

## 🚧 Not Implemented

The following features are currently outside the implemented scope.

| Feature                 | Current Status       |
| ----------------------- | -------------------- |
| Buyer Checkout          | Not implemented      |
| Profile Settings        | Not implemented      |
| Buyer's My Reviews Page | Not implemented      |
| Password Reset          | Not implemented      |
| Terms & Privacy Pages   | Not implemented      |
| Contact Form Delivery   | Not implemented      |
| Newsletter Signup       | Disabled             |
| Social Media Links      | Placeholder links    |
| Seller Reinstatement    | Not supported by API |
| Admin Category Images   | Not supported by API |
| Bulk Listing Approval   | Not implemented      |
| CSV Export              | Not implemented      |

### 🛒 Checkout Limitation

The `/checkout/:listingId` route is currently a placeholder.

Although the API supports order creation, the frontend does not yet implement the buyer checkout flow.

As a result:

- Buyers cannot initiate purchases through the app.
- Paid orders cannot originate from the frontend alone.
- Order receipts are only available for orders created and paid through supported API flows.

### 📩 Contact Form

The contact form currently validates submitted information but does not actually send messages.

The configured contact address is also a `.example` placeholder in:

`src/config/site.ts`

### Other Limitations

- Newsletter registration is disabled.
- Social media links currently point to `#`.
- The API cannot reinstate suspended sellers.
- The API does not support uploading category images through the admin dashboard.
- Bulk approval and CSV export are not available.

---

## 🏁 Project Status

Grabit's frontend includes its public marketplace, authentication, buyer and seller dashboards, admin management, API integration, messaging, wishlist, notifications, and AI shopping assistant.

The most significant outstanding functionality is buyer checkout.

**Grabit is an actively developed marketplace frontend, with checkout and several secondary features still pending.**

---

<p align="center">
  <strong>🛍️ Grabit — Give Pre-Owned Goods a New Life.</strong>
  <br />
  Built with Next.js, React, TypeScript, and MongoDB.
</p>
