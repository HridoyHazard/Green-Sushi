# Green Sushi — Website Design

**Date:** 10 December 2026
**Source brief:** `Green_Sushi_Formative_Draft_GBMT3018_v2.docx`

## Intent

Give Green Sushi a premium, credible online home and a working ordering system for
Ipswich students and young professionals. The site must convert interest into
orders while proving the sustainability promise with specifics, not adjectives.

## Goals

- Strong, distinctive brand: Japanese craft + Suffolk produce + low-waste.
- Working online ordering for delivery/collection with a real database.
- Trust content: allergens, sourcing, packaging, food safety, reviews.
- Owner can run orders, menu, reviews, enquiries and key site copy from a secure admin area.
- Fast, accessible, responsive, SEO-ready, deployable to Vercel.

## Non-goals

- Online card payments (orders are paid on collection/delivery).
- Customer accounts/loyalty ledger (student code works; points are explained, not tracked).
- Multi-location, multi-language, live courier tracking.
- Admin-managed gallery images (curated static gallery, easy to replace).

## Approaches considered

1. **Next.js App Router + direct MongoDB (chosen).** Server components query Mongoose
   directly, Route Handlers handle public writes, server actions handle admin writes.
   Fewest layers, good caching and a small client bundle.
2. Separate REST backend. More surface area, slower to build, no benefit at this scale.
3. Headless CMS + commerce SaaS. Great admin, but adds cost/vendor lock-in and replaces
   the MongoDB/admin requirements.

## Architecture

- Next.js 16 App Router, TypeScript, Tailwind CSS v4.
- MongoDB + Mongoose, single cached connection in `src/lib/db.ts`.
- Zod at every trust boundary (API and server actions). Prices stored in pence.
- Custom credentialed admin auth: bcrypt hash + signed httpOnly JWT (`jose`), 8-hour
  session, role check in every admin page/action. Admin users live in MongoDB.
- Public writes: `/api/orders`, `/api/inquiries`, `/api/testimonials` with Zod,
  in-memory rate limiting and server-side price calculation.
- Client state only for cart, filters, dialogs and animated reveals.
- ISR/revalidation on content pages; admin mutations call `revalidatePath`.

## Brand & visual direction

- **Palette:** sumi charcoal `#11201B`, forest `#173A2E`, moss `#2C5A45`,
  washi `#F4F0E5`, rice `#FCFAF4`, yuzu `#E3C36A`, shiso `#C75B3F`.
- **Type:** Fraunces (display serif, editorial warmth) + Manrope (clean sans).
- **Motifs:** circular maki/leaf mon, vertical Japanese type, hairline rules,
  asymmetric photo frames, paper grain, generous whitespace. No generic SaaS gradients.
- **Motion:** restrained scroll reveals, magnetic hover, drawer slide-over; honours
  `prefers-reduced-motion`.

## Pages

Home, Menu, About, Sustainability, Gallery, Offers, Testimonials, Contact, FAQ,
Allergens, Privacy, Terms, Checkout, Order confirmation. Admin: login, dashboard,
orders, menu, testimonials, enquiries, content.

## Data model

`MenuItem`, `Order`, `Testimonial`, `Inquiry`, `User`, `SiteContent` (singleton).
Order snapshots item name/price so later menu edits never rewrite history.

## Success checks

- Production build passes, no type/lint errors.
- Order and enquiry submissions persist and are visible in admin.
- Admin login gates every admin route and mutation.
- Menu filters, search, pagination, status updates work.
- Mobile/desktop layouts, keyboard navigation, contrast and alt text verified.
