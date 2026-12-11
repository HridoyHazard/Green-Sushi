# Green Sushi

A production-ready website and ordering system for a sustainable sushi takeaway with collection points across the UK. The public site is editorial and photo-led; the back office gives the kitchen one place to manage orders, menu stock, reviews, enquiries and site content.

## Stack

- **Next.js 16** App Router with React 19 and TypeScript
- **Tailwind CSS v4** with a custom design system, plus Radix UI primitives and Lucide icons
- **MongoDB + Mongoose** models for menu, orders, reviews, enquiries, site content, customers and admin users
- **Custom auth**: bcrypt password hashing, signed http-only JWT sessions (`jose`), rate-limited login, separate admin and customer sessions
- **React Hook Form + Zod** on every form, with server-side validation on every write
- **Motion** for restrained reveal animation, **next/image** for responsive photography, **Sonner** for toasts
- **Vercel-compatible**: no local files at runtime, no background workers, no filesystem uploads

## What works

- Full menu with search, category filters, dietary filters and allergen exclusion
- Basket persisted in `localStorage`, quantity controls and slide-over drawer
- Checkout with collection from UK points (London, Birmingham, Manchester, Leeds, Bristol, Glasgow) or local delivery, UK postcode validation, minimum order, delivery fees, free-delivery threshold and a validated student code
- Orders are **repriced server-side** from MongoDB; client prices are never trusted
- Idempotent order creation (`clientRequestId`), duplicate-order protection and per-IP rate limits
- Order confirmation page at `/order/[token]` (unlisted, noindex)
- Customer accounts: register, sign in, edit profile, change password and see order history at `/account`
- Checkout requires sign-in and prefills saved contact/address details
- Contact form and moderated review submissions stored in MongoDB
- Admin sign-in, dashboard metrics, order status management, menu CRUD, review moderation, enquiry handling and site content editing
- Allergen matrix generated from the live menu, FAQ, privacy, terms, sitemap, robots and Open Graph image
- Live sustainability counters computed from orders, a per-order impact receipt, and packaging-return logging in admin
- Collection points in London, Birmingham, Manchester, Leeds, Bristol and Glasgow, each with its own page and its own city-only roll (enforced at checkout)
- Taste profile (spice, vegan/gluten-free/no-raw-fish) saved on the account: the menu filters to it, the home page shows "picked for your taste", and checkout warns about basket conflicts
- "Your usual" one-tap reorder from account order history, plus a standing weekly order (saved day/time/point/box; one tap each week arms checkout for confirmation) listed for the kitchen on the admin dashboard
- Green Points: return a box to earn 10 points (1pt = 1p), redeem against the food subtotal at checkout; the confirmation page carries a QR return label linking to the order
- Build-your-own maki with live allergens and prices, repriced server-side from shared option tables
- Daily special banner (home + menu) with a sold-out state, "complete your bento" pairings in the basket drawer, a group platter planner on Offers, dish-linked reviews with an optional photo link, and 30-minute time windows at checkout
- Security headers, `noindex` on private routes, skip link, reduced-motion support, keyboard-friendly dialogs and form error announcements

## Getting started

```bash
npm install
cp .env.example .env.local
npm run db:dev     # terminal 1: local MongoDB on port 27017
npm run seed       # terminal 2: admin user + demo menu/reviews
npm run dev        # terminal 2 still, or a third terminal
```

Open http://localhost:3000. Customer sign-in lives at `/login`, accounts at `/account`, and the staff area at `/admin`.

`npm run db:dev` uses `mongodb-memory-server` with a persistent `./.mongo-data` folder, so data survives restarts of the script. For production, point `MONGODB_URI` at MongoDB Atlas (or any managed MongoDB) and run `npm run seed` once with `SEED_DEMO_DATA=false`.

### Environment

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `NEXT_PUBLIC_SITE_URL` | Public origin used by metadata, sitemap and JSON-LD |
| `AUTH_SECRET` | At least 32 random characters; signs admin and customer session JWTs |
| `ADMIN_NAME` | Seeded admin display name |
| `ADMIN_EMAIL` | Seeded admin email |
| `ADMIN_PASSWORD` | Seeded admin password (min 10 chars) |
| `SEED_DEMO_DATA` | `true` to load demo menu/pilot reviews; `false` for a clean seed |

Never commit `.env.local`. Generate a fresh secret for each environment:

```bash
node -e "console.log(crypto.randomBytes(32).toString('base64'))"
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build (Turbopack) |
| `npm start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (flat config) |
| `npm run db:dev` | Persistent local MongoDB for development |
| `npm run seed` | Seed admin, site content, menu and pilot reviews |
| `npm run smoke` | End-to-end checks against a running server (set `SMOKE_BASE_URL`) |

## Architecture notes

- Public reads go through `src/lib/data.ts`; writes go through route handlers so validation, rate limiting and same-origin checks live in one place.
- Authentication services live in `src/lib/services/auth.ts`; register and sign-in route handlers stay thin. Passwords are hashed with bcrypt (cost 12), and session cookies are http-only, `SameSite=Lax` and secure in production.
- Customer and admin sessions use different cookies and audiences, so a customer token can never open the admin area. Profile and password changes are server actions gated by `requireCustomerAction()`; `/account` calls `requireCustomerPage()`.
- Admin writes are server actions. Every action calls `requireAdminAction()`; every admin page calls `requireAdminPage()`.
- Rate limiting is in-process. On a multi-instance deployment, swap it for Redis/Upstash (see `src/lib/rate-limit.ts`).
- `src/lib/validation.ts` is the single source of truth for input rules. The checkout endpoint recalculates every line and total from the database.
- Prices are stored in pence as integers. The admin and content forms accept pounds and convert once.
- Public pages use ISR (`revalidate`) and are refreshed from admin actions. Private/admin pages are dynamic.
- `cacheComponents` is intentionally disabled; the app uses regular server rendering and ISR.

## Data and privacy

- No card details are collected. Payment is on collection or delivery.
- Customer passwords are stored only as bcrypt hashes. Sessions are signed JWTs in http-only cookies; changing a password invalidates other devices.
- Pilot reviews are labelled as pilot feedback in the database (`pilot: true`) and in the UI. Do not publish invented customer claims.
- The site stores only what is needed to fulfil orders, answer enquiries and run customer accounts. See `/privacy` for the customer-facing notice.

## Photography

Images in `public/images` are sourced from Unsplash and used to represent the menu style and packaging approach. Replace them with the kitchen's own photography before launch, keeping the same filenames or updating image paths in the admin.

## Deployment checklist

1. Create a MongoDB Atlas database and set `MONGODB_URI`.
2. Set `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and admin seed variables in the hosting environment.
3. Run `npm run seed` once (with `SEED_DEMO_DATA=false` if you do not want demo content).
4. Deploy. Public pages are prerendered, so the build reads MongoDB — make sure `MONGODB_URI` is reachable from the build environment. Admin pages are dynamic.
5. Add the production domain to the platform, then submit `/sitemap.xml` to Google Search Console.
6. Replace demo photography, contact details and social links in `/admin/content`.
