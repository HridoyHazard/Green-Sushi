# Green Sushi A–E Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the UK rebrand/collection points and integrate roadmap A–E (repeat ordering, taste profiles, city pages/rolls, Green Points + QR, build-your-own maki, daily special, pairings, group planner, dish-linked reviews) in lean-real form.

**Architecture:** Existing patterns only — reads via `src/lib/data.ts`, account/admin writes as server actions, public writes as route handlers, RHF+Zod forms, server-side repricing for every order. Shared pure logic lives in `src/lib/taste.ts`, `src/lib/maki.ts`, `src/lib/points.ts` and is exercised through the smoke script (the project's only test harness).

**Tech Stack:** Next.js 16.5 App Router, React 19, TypeScript, Tailwind v4, Mongoose 9, Zod 4, qrcode (only new dependency, Phase 4).

**Spec:** `docs/superpowers/specs/2026-12-11-green-sushi-roadmap-design.md`

## Global Constraints

- Orders require a current customer session (401 gate stays first in `POST /api/orders`).
- All prices recomputed server-side; client-sent prices/names for items are ignored.
- Every write validated in `src/lib/validation.ts`; admin/account actions call `requireAdminAction()`/`requireCustomerAction()`.
- No Ipswich/Suffolk/IP-postcode copy anywhere in `src`, `scripts`, or README after Phase 0.
- No invented sustainability numbers; counters come from orders.
- Per phase: extend `scripts/smoke.ts`, watch the new checks fail against the running old build, implement, `npm run typecheck && npm run lint && npm run build`, restart on 3001, `SMOKE_BASE_URL=http://localhost:3001 npm run smoke` green before the next phase. Restart the app before each smoke run (in-process rate limits).
- MongoDB on 27017 (`npm run db:dev`) must be up for build and smoke.

## Review Focus

1. Sold-out/renamed items in reorder + standing order → skip and name them (Phase 2 test).
2. Points race/overspend → atomic `$gte` guard, 422 (Phase 4 test).
3. City roll at wrong point or on delivery → server 422 (Phase 3 test).
4. Tampered custom-maki option ids → server validation rejects (Phase 5 test).
5. Legacy orders/users missing new fields → fallbacks, no runtime errors (Phase 0–2 smoke).

---

### Task 1 (Phase 0): UK rebrand + collection points

**Files:**
- Done already: `src/lib/constants.ts` (COLLECTION_POINTS, `collectionPointLabel`), `src/lib/types.ts`, `src/lib/models/order.ts`, `src/lib/validation.ts` (UK postcode, collectionPoint refinement), `scripts/smoke.ts` (9 RED checks).
- Modify: `src/lib/data.ts` (mapOrder/mapTestimonial/getCustomerOrders), `src/lib/defaults.ts`, `src/lib/content.ts`, `src/app/layout.tsx`, `src/app/opengraph-image.tsx`, `src/components/brand/logo.tsx`, `src/components/brand/rotating-stamp.tsx`, `src/components/site/site-footer.tsx`, `src/components/checkout/checkout-form.tsx`, `src/app/api/orders/route.ts`, `src/app/(standalone)/order/[token]/page.tsx`, `src/app/(site)/account/page.tsx`, `src/app/admin/(dashboard)/orders/page.tsx`
- Modify (copy sweep): all `(site)` pages, `src/components/account/*`, `src/components/forms/testimonial-form.tsx`, `src/components/admin/menu-form.tsx`, `src/components/admin/content-form.tsx`, `src/app/admin/login/page.tsx`, `src/lib/models/testimonial.ts`, `src/app/api/testimonials/route.ts`, `scripts/seed.ts`, `README.md`
- Create: `scripts/rebrand-db.ts` (one-off: SiteContent fields → DEFAULT_CONTENT, menu item `ipswich-roll` → House Roll, testimonial locations/dish quotes)

**Interfaces:**
- Consumes: `COLLECTION_POINT_VALUES`, `collectionPointLabel(id): string` from constants.
- Produces: `OrderData.collectionPoint: string`, `AccountOrderSummary.collectionPoint: string`, checkout `collectionPoint` field.

- [ ] Step 1: mapOrder + getCustomerOrders include `collectionPoint`; testimonial default location "" (schema/model/api/data).
- [ ] Step 2: orders API stores `collectionPoint` for collection orders ("" for delivery).
- [ ] Step 3: checkout form point `<Select>` when collection; delivery postcode placeholder `LS1 4DY`; fulfilment notes de-Ipswiched.
- [ ] Step 4: confirmation shows `${label} collection point` (fallback "Collection point to be confirmed"); account + admin show the label.
- [ ] Step 5: copy sweep per grep `Ipswich|Suffolk|IP1–` in src/scripts/README (incl. katakana on home, `Est. Ipswich` → `Est. 2026`, structured-data address → country only).
- [ ] Step 6: `npm run seed` (inserts nothing new yet) + `npm run rebrand-db`; grep returns zero matches.
- [ ] Step 7: typecheck/lint/build, restart 3001, smoke → the 9 RED checks pass, zero failures.

### Task 2 (Phase 1): Taste profile + allergen-safe mode

**Files:**
- Create: `src/lib/taste.ts`, `src/components/account/taste-form.tsx`
- Modify: `src/lib/models/user.ts` (taste subdoc), `src/lib/models/menu-item.ts` (`spiceLevel`), `src/lib/types.ts` (`TasteProfile`, `MenuItemData.spiceLevel`, profile taste), `src/lib/validation.ts` (`tasteProfileSchema`), `src/lib/data.ts` (profile + for-you), `src/app/(site)/account/actions.ts` (`updateTasteAction`), `src/app/(site)/account/page.tsx`, `src/app/(site)/page.tsx` (for-you row), `src/app/(site)/menu/page.tsx` + `src/components/menu/menu-browser.tsx` (safe-mode toggle), `src/components/checkout/checkout-form.tsx` (conflict warning), `src/components/admin/menu-form.tsx`, `scripts/seed.ts` (spice values)

**Interfaces:**
- Consumes: cart items with `allergens`/`dietary` (Task 5 enriches CartLine; until then conflicts use name-based fallback — order Task 2 after CartLine enrichment in Task 5a below if simpler).
- Produces: `matchesTaste(item: {dietary, allergens, spiceLevel}, taste): boolean`, `tasteConflicts(items, taste): string[]`, `TasteProfile` type `{ spice: ""|"mild"|"medium"|"hot"; veganOnly: boolean; glutenFreeOnly: boolean; noRawFish: boolean }`.

- [ ] Step 1 (RED): smoke — save taste via direct DB update is not an API; instead assert: GET /menu with logged-in cookie whose user has taste set contains only matching items is hard; simpler RED: `updateTasteAction` is a server action, so test via DB + page render: set `taste.veganOnly=true` on the smoke user, GET /menu html must not contain a raw-fish-only item name that was present before (use the seeded "Salmon Nigiri" name), and GET / must contain "Picked for your taste". Watch fail.
- [ ] Step 2: model/schema/action/form; `getCustomerProfile` returns taste; menu page reads session taste and passes to MenuBrowser (veganOnly/glutenFreeOnly/noRawFish pre-filter + spice cap), toggle overrides locally (localStorage).
- [ ] Step 3: home for-you row when taste non-default; checkout warning via `tasteConflicts` over cart lines (CartLine gains `allergens`/`dietary` from menu cards — small enrichment done here, reused by Task 5).
- [ ] Step 4: seed spiceLevel values + admin select; typecheck/lint/build/smoke green.

### Task 3 (Phase 2): Your usual + standing order

**Files:**
- Create: `src/components/account/reorder-button.tsx`, `src/components/account/standing-order-form.tsx`
- Modify: `src/lib/models/user.ts` (`standingOrder` subdoc), `src/lib/types.ts` (summary item `menuItemId`, `StandingOrder`), `src/lib/validation.ts` (`standingOrderSchema`), `src/lib/data.ts` (`getCustomerOrders` items + `getStandingOrders()`), `src/app/(site)/account/actions.ts` (`saveStandingOrderAction`), `src/app/(site)/account/page.tsx`, `src/app/(site)/checkout/page.tsx` (searchParams point/when defaults), `src/components/checkout/checkout-form.tsx` (accept defaults), `src/app/admin/(dashboard)/page.tsx` (standing list), `src/lib/cart` n/a (uses provider)

**Interfaces:**
- Consumes: `useCart().addItem`, `getMenuItems()` for resolution.
- Produces: standing order stored on user; checkout URL params `?point=<id>&when=<text>` honoured by the form.

- [ ] Step 1 (RED): smoke — after main order, set standingOrder directly in DB on smoke user; assert GET /account (fresh login cookie) contains "Every" + weekday name and point label; assert account order items carry menuItemId via DB order doc (already true) — page-level check is the RED. Watch fail.
- [ ] Step 2: summary items +menuItemId; ReorderButton resolves against live menu (server passes resolved lines), skips unavailable with toast naming them, opens cart→checkout.
- [ ] Step 3: standing form (weekday/time/point, items default = last order), action validates point + items exist; account shows next occurrence; admin dashboard lists actives.
- [ ] Step 4: checkout page reads `point`/`when` searchParams (validated against constants), passes as form defaults.
- [ ] Step 5: build/smoke green.

### Task 4 (Phase 3): City pages + city rolls + slots

**Files:**
- Create: `src/app/(site)/collection-points/page.tsx`, `src/app/(site)/collection-points/[id]/page.tsx`
- Modify: `src/lib/constants.ts` (`COLLECTION_POINT_DETAILS`), `src/lib/models/menu-item.ts` (`collectionPointId`), `src/lib/types.ts`, `src/lib/data.ts` (mapMenuItem), `src/lib/validation.ts` (menu item schema field), `src/components/admin/menu-form.tsx` (select), `src/app/api/orders/route.ts` (city-roll enforcement), `src/components/menu/menu-item-card.tsx` (badge), `src/lib/nav.ts` (link), `src/components/checkout/checkout-form.tsx` (computed time windows), `scripts/seed.ts` (6 city rolls)

**Interfaces:**
- Produces: `COLLECTION_POINTS` entries gain `{ blurb, nearby }` via `COLLECTION_POINT_DETAILS: Record<CollectionPointId, {blurb: string; nearby: string}>`; `MenuItemData.collectionPointId: string`.

- [ ] Step 1 (RED): smoke — GET /collection-points/leeds 200 contains "Leeds"; order a city roll (find by slug `leeds-roll` in DB) for collection at `london` → 422; same roll at `leeds` → 201 (cleanup ids added). Watch fail.
- [ ] Step 2: constants details + pages (static params, notFound), nav/footer links.
- [ ] Step 3: model/types/admin/seed (6 rolls: `${city} Roll`, slugs `<city>-roll`, reuse images, prices 1150–1250); run seed to insert.
- [ ] Step 4: API enforcement + card badge + cart-line `collectionPointId` warning in checkout form.
- [ ] Step 5: time windows in checkout form (30-min slots today/tomorrow generated client-side; `requestedFor` unchanged server-side).
- [ ] Step 6: build/smoke green.

### Task 5 (Phase 4): Green Points + QR

**Files:**
- Create: `src/lib/points.ts`
- Modify: `package.json` (add `qrcode`, `@types/qrcode`), `src/lib/models/user.ts` (`greenPoints`), `src/lib/models/order.ts` (`pointsRedeemed`), `src/lib/types.ts`, `src/lib/validation.ts` (`redeemPoints`), `src/lib/data.ts` (profile balance), `src/app/admin/actions.ts` (award on transition), `src/app/api/orders/route.ts` (redeem), `src/components/checkout/checkout-form.tsx` (redeem checkbox), `src/app/(standalone)/order/[token]/page.tsx` (QR), `src/app/(site)/account/page.tsx` (balance)

- [ ] Step 1 (RED): smoke — set smoke user `greenPoints=500` in DB; order with `redeemPoints:true` → DB order `pointsRedeemed=500` (capped), user balance drops by 500; call `awardReturnPoints` via imported lib on the main order → balance +10 once, second call no-op. Watch fail.
- [ ] Step 2: `points.ts` (`awardReturnPoints(orderId): Promise<boolean>`, `RETURN_POINTS=10`); admin action calls it when update modifiedCount>0.
- [ ] Step 3: orders API redeem flow (cap at subtotal−studentDiscount; atomic deduct; refund on create failure; fieldErrors on insufficient balance).
- [ ] Step 4: checkout checkbox (shows balance + £ value), confirmation points line, QR data URL (`QRCode.toDataURL(url)`, try/catch fallback to URL text), account balance.
- [ ] Step 5: build/smoke green.

### Task 6 (Phase 5): Build-your-own maki + daily special + pairings

**Files:**
- Create: `src/lib/maki.ts`, `src/components/menu/maki-builder.tsx`, `src/app/api/menu/route.ts`
- Modify: `src/components/cart/cart-provider.tsx` (CartLine enrichment), `src/components/menu/menu-item-card.tsx` (pass allergens/dietary/category/point), `src/components/cart/cart-drawer.tsx` (pairings), `src/lib/validation.ts` (custom item), `src/lib/types.ts` (`CustomMaki`, order item allergens), `src/lib/models/order.ts` (item allergens), `src/app/api/orders/route.ts` (custom repricing), `src/lib/models/menu-item.ts` + types/validation/admin form (`dailySpecial`), `src/app/(site)/page.tsx` + `menu/page.tsx` (special banner), `scripts/seed.ts` (flag poke)

**Interfaces:**
- Produces: `MAKI_BASES/MAKI_FILLINGS/MAKI_SAUCES/MAKI_EXTRAS`, `customMakiSummary(input): { name; price; allergens; dietary }`, `CustomMakiInput { base; filling; sauce; extras: string[] }`.

- [ ] Step 1 (RED): smoke — order with `customMaki` valid payload → 201, DB item price equals shared-table price; tampered filling id → 422; GET /api/menu 200 returns array containing seeded slug. Watch fail.
- [ ] Step 2: `maki.ts` tables (base price 750p; filling modifiers; allergens per option) + validation + API repricing (menuItemId stored `custom-maki`).
- [ ] Step 3: CartLine enrichment (`menuItemId`, `customMaki?`, `allergens`, `dietary`, `category`, `collectionPointId`); signature line ids for custom lines; checkout payload mapping; drawer line labels.
- [ ] Step 4: builder UI on /menu (live price/allergens, taste-profile warning), adds custom line to cart.
- [ ] Step 5: dailySpecial field + banner (available → linked card; flagged-but-unavailable → "Today's special is sold out"); seed flag on Yuzu Salmon Poke; DB script sets it on existing row.
- [ ] Step 6: pairings in drawer via GET /api/menu (up to 3 sides not in basket, add buttons).
- [ ] Step 7: build/smoke green.

### Task 7 (Phase 6): Group planner + dish-linked reviews

**Files:**
- Create: `src/components/offers/group-planner.tsx`
- Modify: `src/lib/models/testimonial.ts` (`dish`, `imageUrl`), `src/lib/types.ts`, `src/lib/validation.ts` (testimonial schema), `src/lib/data.ts` (mapTestimonial), `src/app/api/testimonials/route.ts`, `src/components/forms/testimonial-form.tsx` (dish select + image URL), `src/app/(site)/testimonials/page.tsx` (pass menu), `src/components/site/testimonial-card.tsx` (dish + image), `src/app/(site)/offers/page.tsx` (planner), `scripts/seed.ts` (dish values), `scripts/smoke.ts` (submit review with dish)

**Interfaces:**
- Produces: `TestimonialData.dish: string`, `imageUrl: string`.

- [ ] Step 1 (RED): smoke — submit review with `dish: "Garden Maki"` → DB doc stores it; GET /testimonials admin-pending not required; offers page html contains planner copy "Feeding". Watch fail (dish currently stripped).
- [ ] Step 2: schema/model/api/form/card wiring; imageUrl validated `z.string().url()` optional, rendered only when present.
- [ ] Step 3: planner — heads 2–12, boxes = ceil(heads/3) of largest bundle from live menu, total price, add-to-basket.
- [ ] Step 4: build/smoke green.

### Task 8 (Phase 7): Polish + QA + delivery

- [ ] `unslop-anything` review on new surfaces only; fix generic-UI tells found.
- [ ] Browser QA (desktop + mobile) on home, menu+builder, collection pages, account, checkout, offers, confirmation.
- [ ] Full typecheck/lint/build/smoke from a fresh server; README updated (collection points, taste, points, builder, standing orders).
- [ ] Commit all phases (including earlier uncommitted sustainability/auth work) and push `main` to origin.
