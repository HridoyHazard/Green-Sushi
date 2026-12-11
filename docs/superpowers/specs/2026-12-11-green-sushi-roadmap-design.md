# Green Sushi A–E Roadmap — Design

Date: 2026-12-11
Status: Approved approach (lean-real everywhere, chosen by owner 2026-12-11)

## Intent

Evolve the existing Green Sushi site (Next.js 16 App Router, TypeScript, Tailwind v4,
MongoDB/Mongoose, customer + admin JWT sessions) into the full A–E roadmap without
rewriting working parts: repeat ordering (A), provable sustainability (B), UK
collection points that feel real (C), an interactive menu (D), and student/group
growth (E). UK-wide branding replaces every Ipswich/Suffolk/IP-postcode reference.

## Already built and verified (do not redo)

- B1 impact receipt on `/order/[token]` (per-order facts only, no invented CO₂).
- B3 live sustainability counters from orders on `/sustainability`.
- Packaging-return logging (`packagingReturnedAt`, admin one-way mark by order number).
- Login-required ordering (API 401 gate on `POST /api/orders`, checkout page gate).
- In progress when this design was written: UK rebrand + selectable collection
  points (London, Birmingham, Manchester, Leeds, Bristol, Glasgow) — smoke RED
  written (9 failing checks), constants/types/model/validation partially edited.

## Approaches considered

1. **Lean-real everywhere (chosen).** Every listed feature works end-to-end in the
   smallest honest form inside the current stack. Only new dependency: `qrcode`
   (server-rendered QR data URL). Trade-off: a few experiences are confirm-mediated
   rather than fully automatic (see compromises).
2. **Full-native infrastructure (rejected).** Scheduler-created unattended weekly
   orders, file-upload service for review photos, fuller credit wallet. Rejected:
   needs external services/credentials, conflicts with the owner's
   login-required-ordering rule, and cannot run in this environment.

## Compromises recorded (owner-approved)

- **Standing weekly order (A2):** saved schedule + items on the user; one tap on
  `/account` loads the basket and opens checkout prefilled (point, weekday/time),
  user confirms allergen ack + payment there. No unattended orders: payment and
  allergen confirmation are per-order, and ordering requires a live session.
  Kitchen visibility via an admin standing-orders list.
- **QR return loop (B2):** QR on the confirmation page encoding the order URL
  (printable return label for the box); staff still log the return by scanning/
  quoting the order number. Physical box printing is out of scope for the web app.
- **Green Points (B2):** +10 points when a packaging return is first logged;
  redeemable at checkout (1 point = 1p, capped at the food subtotal after student
  discount), deducted atomically server-side and refunded if order creation fails.
- **Photo reviews (E2):** dish-linked reviews with an optional hosted image URL
  (validated https URL); no upload service. Dish link is the trust feature.
- **Grouped delivery slots (C3):** checkout offers computed 30-minute windows for
  today/tomorrow instead of vague times; kitchen batches nearby orders. The
  existing `requestedFor` string field and admin display are reused.

## Features by phase

### Phase 0 — UK rebrand + collection points (finish in-progress work)
Sweep Ipswich/Suffolk/IP1–IP5 from layout, constants, defaults, logo, footer,
rotating stamp, OG image, all pages, content.ts, seed, README. `SiteContent`
live DB doc and seeded demo rows updated by a one-off DB script (seed uses
`$setOnInsert`). Collection points in `src/lib/constants.ts`; order stores
`collectionPoint`; checkout requires a valid point for collection; UK postcode
regex; point shown on confirmation/account/admin with graceful fallback for old
orders. Tests: 9 smoke checks already RED.

### Phase 1 — Taste profile, value picks, allergen-safe mode (A3 + D4)
- `User.taste { spice: ""|"mild"|"medium"|"hot", veganOnly, glutenFreeOnly, noRawFish }`;
  account form + `updateTasteAction` (existing account action pattern).
- `MenuItem.spiceLevel` 0–3 (admin select; seeded values); purely a filter/sort signal.
- `src/lib/taste.ts`: `matchesTaste(item, taste)`, `tasteConflicts(items, taste)`.
- Home "for you" row and `/menu` default filtering respect the profile (both pages
  become dynamic when a session exists); menu allergen-safe toggle (localStorage,
  initialised from profile) filters the browser.
- Checkout shows a non-blocking warning listing basket items conflicting with the profile.

### Phase 2 — Your usual + standing order (A1 + A2)
- `AccountOrderSummary.items` gains `menuItemId`; `getCustomerOrders` maps it.
- `ReorderButton` (client, cart context): resolves the last order's items against
  the live menu server-side (account page), adds available items, opens checkout.
  Sold-out items are skipped and named in a toast.
- `User.standingOrder { active, weekday (0–6), time "HH:MM", collectionPointId,
  items: [{menuItemId, quantity}] }`; account form saves from the last order or
  current standing items; "Place this week's box" loads basket and goes to
  `/checkout?point=…&when=…` (checkout page passes defaults into the form).
- Admin dashboard lists active standing orders (name, next slot, point, item count).

### Phase 3 — Collection-point pages, city rolls, delivery slots (C1–C3)
- `COLLECTION_POINT_DETAILS` in constants (blurb, nearby note per city).
- `/collection-points` index + `/collection-points/[id]` pages (static params from
  constants, hours from site content), linked from nav/footer.
- `MenuItem.collectionPointId` ("" = everywhere): six seeded city rolls; orders API
  rejects a city roll unless fulfilment is collection at that exact point (422 with
  field error); menu shows a city badge; admin menu form select.
- Checkout time options become computed 30-min windows (today from next slot,
  tomorrow morning slots).

### Phase 4 — Green Points + QR return label (B2 completion)
- `User.greenPoints` int ≥ 0; `Order.pointsRedeemed` int.
- `src/lib/points.ts`: `awardReturnPoints(orderId)` — called by the existing admin
  packaging-return action only on the null→set transition (+10 to the ordering user).
- Checkout: `redeemPoints` boolean; server caps value at post-discount subtotal,
  deducts atomically (`greenPoints >= used` guard) before create, refunds on failure.
- Confirmation page renders QR (`qrcode` → data URL) of `/order/[token]` in the
  return-the-box block; account shows balance.

### Phase 5 — Build-your-own maki, daily special, cart pairings (D1–D3)
- `src/lib/maki.ts` shared option tables (base/filling/sauce/extras with price
  modifiers in pence and allergen lists) + `buildYourOwnMaki()` returning
  `{ name, price, allergens, dietary }`. Builder UI on `/menu` (client): live
  price/allergens, warns against the taste profile.
- Cart lines gain `menuItemId`, `customMaki?`, `allergens?`, `dietary?`,
  `category?`, `collectionPointId?`; line key stays `id` (custom lines use a
  signature id). Checkout sends `customMaki` payload; server reprices via the same
  shared table — client prices still never trusted.
- `MenuItem.dailySpecial` boolean (admin flag); home/menu banner shows the flagged
  item, or "sold out" when unavailable.
- `GET /api/menu` public route; cart drawer "Complete your bento" suggests up to 3
  available sides not already in the basket, with add buttons.

### Phase 6 — Group planner + dish-linked reviews (E1 + E2)
- Offers page `GroupPlanner` (client): heads 2–12 → recommended platter count from
  the live bundles (largest bundle, serves 3 per box) and total price; add-to-basket
  + 24h-notice copy.
- `Testimonial.dish` snapshot string; review form dish select (menu items passed
  from the server page); optional `imageUrl` (validated URL) shown on the card;
  seeded pilot reviews linked to dishes.

### Phase 7 — Polish, QA, delivery
- `unslop-anything` review pass limited to new surfaces (collection pages, builder,
  planner, account additions); browser visual QA at desktop/mobile widths.
- Full `typecheck`, `lint`, `build`, `smoke` (extended per phase, RED→GREEN each);
  DB rebrand script applied; seed re-run for new items; commit + push.
- Note: no "UI/UX Pro Max" skill is installed in this environment (checked the
  available skill list); closest installed UI skills are `unslop-anything` and
  `ponytail-review`, which are what get used.

## Constraints

- No general rewrite; reuse existing patterns (data.ts reads, server actions for
  account/admin writes, route handlers for public writes, RHF+Zod forms).
- Orders remain login-required; every price is recomputed server-side.
- One new dependency maximum (`qrcode` + its types). No upload/scheduler services.
- No invented metrics: sustainability numbers come from orders only.
- MongoDB must be reachable for build (public pages prerender) and smoke.

## Review focus (inputs most likely to bite)

1. Reorder/standing items that sold out or were renamed since the original order — skip + name them, never break checkout.
2. Redeeming more points than the balance, or two rapid checkouts racing the balance — atomic guard, clear 422.
3. City roll ordered for delivery or the wrong collection point — server 422, cart warning.
4. Custom maki payload with unknown option ids tampered in the request — server validates against the shared tables.
5. Old orders with no `collectionPoint` (and users with no taste/standing fields) — display fallbacks, no crashes.
