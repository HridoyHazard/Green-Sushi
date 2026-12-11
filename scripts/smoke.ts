import { randomUUID } from "node:crypto";
import { loadEnvFile } from "node:process";

try {
  loadEnvFile(".env.local");
} catch {
  // Host environment may provide the variables.
}

const baseUrl = (process.env.SMOKE_BASE_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);

let failures = 0;

function check(name: string, condition: boolean, detail = "") {
  if (condition) {
    console.log(`  ok   ${name}`);
  } else {
    failures += 1;
    console.error(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function sessionCookie(response: Response) {
  return (
    response.headers.getSetCookie()[0]?.split(";")[0] ??
    response.headers.get("set-cookie")?.split(";")[0] ??
    ""
  );
}

async function main() {
  const { connectDB } = await import("../src/lib/db");
  const { default: mongoose } = await import("mongoose");
  const { MenuItem } = await import("../src/lib/models/menu-item");
  const { Order } = await import("../src/lib/models/order");
  const { Inquiry } = await import("../src/lib/models/inquiry");
  const { Testimonial } = await import("../src/lib/models/testimonial");
  const { User } = await import("../src/lib/models/user");
  const { getSiteContent } = await import("../src/lib/data");

  await connectDB();
  const content = await getSiteContent();
  const menuItem = await MenuItem.findOne({ available: true }).lean();
  if (!menuItem) throw new Error("No available menu item. Run npm run seed first.");

  const clientRequestId = randomUUID();
  const guestRequestId = randomUUID();
  const staleRequestId = randomUUID();
  const missingPointRequestId = randomUUID();
  const invalidPointRequestId = randomUUID();
  const deliveryRequestId = randomUUID();
  const cityWrongRequestId = randomUUID();
  const cityRightRequestId = randomUUID();
  const insufficientPointsRequestId = randomUUID();
  const customMakiRequestId = randomUUID();
  const tamperedMakiRequestId = randomUUID();
  const smokeEmail = `smoke-${Date.now()}@example.com`;
  const customerEmail = `customer-${Date.now()}@example.com`;
  const customerPassword = "SmokeTest2026!";

  try {
    console.log("\nPublic pages");
    for (const path of [
      "/",
      "/menu",
      "/about",
      "/sustainability",
      "/gallery",
      "/offers",
      "/testimonials",
      "/contact",
      "/faq",
      "/allergens",
      "/privacy",
      "/terms",
      "/checkout",
      "/sitemap.xml",
      "/robots.txt",
    ]) {
      const response = await fetch(`${baseUrl}${path}`);
      check(`${path} responds 200`, response.status === 200, `got ${response.status}`);
    }
    const homeHtml = await (await fetch(`${baseUrl}/`)).text();
    check(
      "homepage carries no single-location branding",
      !homeHtml.includes("Ipswich") && !homeHtml.includes("IP1–5"),
    );

    console.log("\nAdmin protection");
    const adminUnauthed = await fetch(`${baseUrl}/admin`, { redirect: "manual" });
    check(
      "unauthenticated /admin redirects",
      [302, 303, 307, 308].includes(adminUnauthed.status),
      `got ${adminUnauthed.status}`,
    );
    check(
      "redirect points at admin login",
      (adminUnauthed.headers.get("location") || "").includes("/admin/login"),
      adminUnauthed.headers.get("location") || "no location",
    );

    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: "definitely-not-the-password",
      }),
    });
    check("wrong password is rejected", badLogin.status === 401, `got ${badLogin.status}`);

    const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      }),
    });
    check("admin can sign in", goodLogin.status === 200, `got ${goodLogin.status}`);
    const cookie =
      goodLogin.headers.getSetCookie()[0]?.split(";")[0] ??
      goodLogin.headers.get("set-cookie")?.split(";")[0] ??
      "";

    const adminAuthed = await fetch(`${baseUrl}/admin`, {
      headers: { cookie },
      redirect: "manual",
    });
    check("authenticated /admin is allowed", adminAuthed.status === 200, `got ${adminAuthed.status}`);
    const adminHtml = await adminAuthed.text();
    check("dashboard renders kitchen data", adminHtml.includes("Today in the kitchen"));

    for (const path of ["/admin/orders", "/admin/menu", "/admin/inquiries", "/admin/testimonials", "/admin/content"]) {
      const response = await fetch(`${baseUrl}${path}`, { headers: { cookie } });
      check(`${path} responds 200`, response.status === 200, `got ${response.status}`);
    }

    console.log("\nCustomer authentication");
    const unauthedAccount = await fetch(`${baseUrl}/account`, {
      redirect: "manual",
    });
    check(
      "unauthenticated /account redirects",
      [302, 303, 307, 308].includes(unauthedAccount.status),
      `got ${unauthedAccount.status}`,
    );
    check(
      "account redirect points at /login",
      (unauthedAccount.headers.get("location") || "").includes("/login"),
      unauthedAccount.headers.get("location") || "no location",
    );

    const signup = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Smoke Customer",
        email: customerEmail,
        phone: "07700 900456",
        password: customerPassword,
      }),
    });
    check("customer can register", signup.status === 200, `got ${signup.status}`);
    const customerCookie = sessionCookie(signup);
    check(
      "registration sets a customer session",
      customerCookie.startsWith("gs_customer_session="),
      customerCookie || "no cookie",
    );

    const duplicateSignup = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Smoke Customer",
        email: customerEmail,
        password: customerPassword,
      }),
    });
    check(
      "duplicate registration is rejected",
      duplicateSignup.status === 409,
      `got ${duplicateSignup.status}`,
    );

    const wrongCustomerLogin = await fetch(
      `${baseUrl}/api/auth/customer/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: customerEmail,
          password: "definitely-not-the-password",
        }),
      },
    );
    check(
      "wrong customer password is rejected",
      wrongCustomerLogin.status === 401,
      `got ${wrongCustomerLogin.status}`,
    );

    const customerLogin = await fetch(`${baseUrl}/api/auth/customer/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: customerEmail,
        password: customerPassword,
      }),
    });
    check(
      "customer can sign in",
      customerLogin.status === 200,
      `got ${customerLogin.status}`,
    );
    const loginCookie = sessionCookie(customerLogin);
    check(
      "sign-in returns a customer session",
      loginCookie.startsWith("gs_customer_session="),
      loginCookie || "no cookie",
    );

    const customerOnAdmin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: customerEmail,
        password: customerPassword,
      }),
    });
    check(
      "customer cannot sign into admin",
      customerOnAdmin.status === 401,
      `got ${customerOnAdmin.status}`,
    );

    const customerDoc = await User.findOne({ email: customerEmail }).lean();
    check("customer is persisted with the customer role", customerDoc?.role === "customer");

    const accountAuthed = await fetch(`${baseUrl}/account`, {
      headers: { cookie: loginCookie },
    });
    check(
      "authenticated /account is allowed",
      accountAuthed.status === 200,
      `got ${accountAuthed.status}`,
    );
    const accountHtml = await accountAuthed.text();
    check("account renders the customer name", accountHtml.includes("Smoke Customer"));

    console.log("\nOrder flow");
    const orderBody = {
      customer: {
        name: "Smoke Test",
        email: smokeEmail,
        phone: "07700 900123",
      },
      fulfilment: "collection",
      collectionPoint: "leeds",
      address: "",
      postcode: "",
      requestedFor: "As soon as possible",
      notes: "Automated smoke test order",
      discountCode: content.studentCode,
      items: [{ id: menuItem._id.toString(), quantity: 2 }],
      allergenAck: true,
      clientRequestId,
    };

    const createOrder = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: loginCookie,
      },
      body: JSON.stringify(orderBody),
    });
    const created = (await createOrder.json()) as {
      ok?: boolean;
      token?: string;
      orderNumber?: string;
      error?: string;
    };
    check("order is created", createOrder.status === 201, created.error || `got ${createOrder.status}`);
    check("order returns a token", Boolean(created.token));
    check("order returns a number", Boolean(created.orderNumber));

    const duplicate = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: loginCookie },
      body: JSON.stringify(orderBody),
    });
    const duplicated = (await duplicate.json()) as { token?: string; duplicate?: boolean };
    check("repeat submit is idempotent", duplicated.token === created.token && Boolean(duplicated.duplicate));

    if (created.token) {
      const confirmation = await fetch(`${baseUrl}/order/${created.token}`);
      const html = await confirmation.text();
      check("confirmation page renders", confirmation.status === 200, `got ${confirmation.status}`);
      check(
        "confirmation shows the order number",
        Boolean(created.orderNumber) && html.includes(created.orderNumber as string),
      );
      check(
        "confirmation shows the impact receipt",
        html.includes("Your impact") && html.includes("plastic-free"),
      );
      check(
        "confirmation shows the chosen collection point",
        html.includes("Leeds collection point"),
      );
      check(
        "confirmation explains how to return packaging",
        html.includes("Bring the box back"),
      );
      check(
        "confirmation carries a scannable return QR",
        html.includes("data:image/png"),
      );

      const accountWithOrder = await fetch(`${baseUrl}/account`, {
        headers: { cookie: loginCookie },
      });
      const accountWithOrderHtml = await accountWithOrder.text();
      check(
        "account lists the customer order",
        Boolean(created.orderNumber) &&
          accountWithOrderHtml.includes(created.orderNumber as string),
      );
      check(
        "account shows the chosen collection point",
        accountWithOrderHtml.includes("Leeds"),
      );
    }

    // Ordering requires sign-in: without a session the API rejects the
    // order and nothing is persisted, whatever the request body claims.
    const guestOrder = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...orderBody,
        customer: { ...orderBody.customer, email: customerEmail },
        clientRequestId: guestRequestId,
      }),
    });
    check(
      "guest cannot place an order",
      guestOrder.status === 401,
      `got ${guestOrder.status}`,
    );

    // A valid JWT whose tokenVersion is stale must not bounce between
    // /login and /account (a redirect loop).
    await User.updateOne(
      { email: customerEmail },
      { $inc: { tokenVersion: 1 } },
    );
    const staleLogin = await fetch(`${baseUrl}/login`, {
      headers: { cookie: loginCookie },
      redirect: "manual",
    });
    check(
      "stale customer session can reach sign-in",
      staleLogin.status === 200,
      `got ${staleLogin.status}`,
    );
    const staleAccount = await fetch(`${baseUrl}/account`, {
      headers: { cookie: loginCookie },
      redirect: "manual",
    });
    const staleAccountBody = await staleAccount.text();
    check(
      "stale customer session is redirected from /account",
      [302, 303, 307, 308].includes(staleAccount.status) ||
        (staleAccount.status === 200 &&
          staleAccountBody.includes("NEXT_REDIRECT") &&
          staleAccountBody.includes("/login")),
      `got ${staleAccount.status}`,
    );

    const staleOrder = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: loginCookie },
      body: JSON.stringify({ ...orderBody, clientRequestId: staleRequestId }),
    });
    check(
      "stale session cannot place an order",
      staleOrder.status === 401,
      `got ${staleOrder.status}`,
    );

    const missingOrder = await fetch(`${baseUrl}/order/${randomUUID()}`);
    check(
      "unknown order token returns 404",
      missingOrder.status === 404,
      `got ${missingOrder.status}`,
    );

    // The login above is stale now; sign in again for a current session.
    const relogin = await fetch(`${baseUrl}/api/auth/customer/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: customerEmail,
        password: customerPassword,
      }),
    });
    check(
      "customer can sign in again after stale session",
      relogin.status === 200,
      `got ${relogin.status}`,
    );
    const freshCookie = sessionCookie(relogin);

    // Collection orders must name a known UK collection point.
    const missingPoint = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: freshCookie },
      body: JSON.stringify({
        ...orderBody,
        collectionPoint: "",
        clientRequestId: missingPointRequestId,
      }),
    });
    check(
      "collection order without a point is rejected",
      missingPoint.status === 422,
      `got ${missingPoint.status}`,
    );

    // Delivery accepts any UK postcode, not just one city's. This order
    // also redeems Green Points: 500 points = £5 off the food subtotal.
    await User.updateOne(
      { email: customerEmail },
      { $set: { greenPoints: 500 } },
    );
    const ukDelivery = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: freshCookie },
      body: JSON.stringify({
        ...orderBody,
        fulfilment: "delivery",
        collectionPoint: "",
        address: "1 Smoke Street, Leeds",
        postcode: "LS1 4DY",
        discountCode: "",
        redeemPoints: true,
        clientRequestId: deliveryRequestId,
        items: [{ id: menuItem._id.toString(), quantity: 4 }],
      }),
    });
    check(
      "delivery accepts a non-Ipswich UK postcode",
      ukDelivery.status === 201,
      `got ${ukDelivery.status}`,
    );

    // Balance is now spent; asking to redeem again must be refused.
    const insufficientPoints = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: freshCookie },
      body: JSON.stringify({
        ...orderBody,
        redeemPoints: true,
        clientRequestId: insufficientPointsRequestId,
      }),
    });
    check(
      "redeeming with no Green Points is rejected",
      insufficientPoints.status === 422,
      `got ${insufficientPoints.status}`,
    );

    // Build-your-own maki: priced server-side from the shared option tables.
    const customMaki = {
      base: "white-rice",
      filling: "salmon",
      sauce: "spicy-mayo",
      extras: ["sesame"],
    };
    const customOrder = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: freshCookie },
      body: JSON.stringify({
        ...orderBody,
        items: [{ id: "custom-maki", quantity: 2, customMaki }],
        discountCode: "",
        clientRequestId: customMakiRequestId,
      }),
    });
    check(
      "custom maki order is created",
      customOrder.status === 201,
      `got ${customOrder.status}`,
    );
    const storedCustom = await Order.findOne({
      clientRequestId: customMakiRequestId,
    }).lean();
    let expectedCustomPrice: number | null = null;
    try {
      const { customMakiSummary } = await import("../src/lib/maki");
      expectedCustomPrice = customMakiSummary(customMaki)?.price ?? null;
    } catch {
      expectedCustomPrice = null;
    }
    check(
      "custom maki is repriced from the shared tables",
      expectedCustomPrice !== null &&
        storedCustom?.items?.[0]?.price === expectedCustomPrice,
      `stored ${storedCustom?.items?.[0]?.price ?? "none"}, expected ${expectedCustomPrice ?? "unknown"}`,
    );
    const adminOrdersHtml = await (
      await fetch(`${baseUrl}/admin/orders`, { headers: { cookie } })
    ).text();
    check(
      "kitchen sees the full custom maki spec",
      adminOrdersHtml.includes("White sushi rice") &&
        adminOrdersHtml.includes("Spicy mayo"),
    );

    const tamperedMaki = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: freshCookie },
      body: JSON.stringify({
        ...orderBody,
        items: [
          {
            id: "custom-maki",
            quantity: 1,
            customMaki: { ...customMaki, filling: "unicorn" },
          },
        ],
        discountCode: "",
        clientRequestId: tamperedMakiRequestId,
      }),
    });
    check(
      "tampered custom maki option is rejected",
      tamperedMaki.status === 422,
      `got ${tamperedMaki.status}`,
    );

    const menuApi = await fetch(`${baseUrl}/api/menu`);
    let menuApiBody: { slug?: string }[] = [];
    try {
      menuApiBody = (await menuApi.json()) as { slug?: string }[];
    } catch {
      menuApiBody = [];
    }
    check(
      "menu API returns the live menu",
      menuApi.status === 200 &&
        Array.isArray(menuApiBody) &&
        menuApiBody.some((item) => item.slug === "house-roll"),
      `got ${menuApi.status}`,
    );

    const menuSpecialHtml = await (await fetch(`${baseUrl}/menu`)).text();
    check(
      "menu shows the daily special banner",
      menuSpecialHtml.includes("Today's special"),
    );

    const badOrder = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: freshCookie },
      body: JSON.stringify({ ...orderBody, items: [], clientRequestId: randomUUID() }),
    });
    check("empty basket is rejected", badOrder.status === 422, `got ${badOrder.status}`);

    // City-only rolls: the Leeds roll only collects in Leeds.
    const cityRoll = await MenuItem.findOne({ slug: "leeds-roll" }).lean();
    check("leeds city roll is seeded", Boolean(cityRoll));
    if (cityRoll) {
      const cityBody = {
        ...orderBody,
        items: [{ id: cityRoll._id.toString(), quantity: 1 }],
        discountCode: "",
      };
      const wrongCity = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: freshCookie },
        body: JSON.stringify({
          ...cityBody,
          collectionPoint: "london",
          clientRequestId: cityWrongRequestId,
        }),
      });
      check(
        "city roll is rejected at the wrong point",
        wrongCity.status === 422,
        `got ${wrongCity.status}`,
      );
      const rightCity = await fetch(`${baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: freshCookie },
        body: JSON.stringify({
          ...cityBody,
          collectionPoint: "leeds",
          clientRequestId: cityRightRequestId,
        }),
      });
      check(
        "city roll is accepted at its own point",
        rightCity.status === 201,
        `got ${rightCity.status}`,
      );
    }

    const { buildTimeWindows } = await import("../src/lib/time-windows");
    const windows = buildTimeWindows(new Date(2026, 11, 11, 10, 45));
    check(
      "checkout offers timed windows",
      windows[0] === "As soon as possible" &&
        windows.some((w) => /^Today \d{2}:\d{2}–\d{2}:\d{2}$/.test(w)) &&
        windows.some((w) => /^Tomorrow 11:30–12:00$/.test(w)),
      windows.join(" | "),
    );

    console.log("\nEnquiry and review");
    const inquiryResponse = await fetch(`${baseUrl}/api/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Smoke Test",
        email: smokeEmail,
        phone: "",
        subject: "General question",
        message: "Automated smoke test enquiry. Safe to delete.",
        company: "",
      }),
    });
    check("enquiry is saved", inquiryResponse.status === 201, `got ${inquiryResponse.status}`);

    const reviewResponse = await fetch(`${baseUrl}/api/testimonials`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Smoke Test",
        location: "London",
        dish: "Garden Maki",
        imageUrl: "https://example.com/garden-maki.jpg",
        email: smokeEmail,
        rating: 5,
        quote: "Automated smoke test review for the kitchen. Safe to delete.",
        company: "",
      }),
    });
    check("review is submitted for moderation", reviewResponse.status === 201, `got ${reviewResponse.status}`);
    const pendingReview = await Testimonial.findOne({ email: smokeEmail }).lean();
    check("review is not auto-approved", Boolean(pendingReview) && pendingReview?.approved === false);
    check(
      "review is linked to its dish",
      (pendingReview as { dish?: string } | null)?.dish === "Garden Maki",
      `stored ${(pendingReview as { dish?: string } | null)?.dish || "none"}`,
    );

    console.log("\nDatabase checks");
    const storedOrder = await Order.findOne({ clientRequestId }).lean();
    check("order is persisted", Boolean(storedOrder));
    check(
      "guest order was not persisted",
      !(await Order.findOne({ clientRequestId: guestRequestId }).lean()),
    );
    check(
      "stale-session order was not persisted",
      !(await Order.findOne({ clientRequestId: staleRequestId }).lean()),
    );
    check(
      "order is repriced from the database",
      storedOrder?.subtotal === (menuItem.price as number) * 2,
      `stored ${storedOrder?.subtotal}, expected ${menuItem.price * 2}`,
    );
    check("order paid-in-person only", storedOrder?.paymentMethod === "pay-in-person");
    check(
      "order is linked to the signed-in customer",
      Boolean(customerDoc) &&
        storedOrder?.customerId === customerDoc?._id.toString(),
      `stored ${storedOrder?.customerId || "none"}`,
    );
    check(
      "order stores the chosen collection point",
      (storedOrder as { collectionPoint?: string } | null)?.collectionPoint ===
        "leeds",
      `stored ${(storedOrder as { collectionPoint?: string } | null)?.collectionPoint || "none"}`,
    );
    const storedDelivery = await Order.findOne({
      clientRequestId: deliveryRequestId,
    }).lean();
    check(
      "UK delivery postcode is persisted",
      storedDelivery?.postcode === "LS1 4DY",
      `stored ${storedDelivery?.postcode || "none"}`,
    );
    check(
      "Green Points were redeemed from the balance",
      (storedDelivery as { pointsRedeemed?: number } | null)
        ?.pointsRedeemed === 500,
      `stored ${(storedDelivery as { pointsRedeemed?: number } | null)?.pointsRedeemed ?? "none"}`,
    );
    const balanceAfterRedeem = await User.findOne({
      email: customerEmail,
    }).lean();
    check(
      "points balance was deducted",
      balanceAfterRedeem?.greenPoints === 0,
      `balance ${balanceAfterRedeem?.greenPoints}`,
    );
    let refunded = false;
    let refundedTwice = true;
    try {
      const { refundPointsForCancelledOrder } = await import(
        "../src/lib/points"
      );
      refunded = await refundPointsForCancelledOrder(
        storedDelivery?._id.toString() ?? "",
        "pending",
        "cancelled",
      );
      refundedTwice = await refundPointsForCancelledOrder(
        storedDelivery?._id.toString() ?? "",
        "pending",
        "cancelled",
      );
    } catch {
      refunded = false;
    }
    const balanceAfterRefund = await User.findOne({
      email: customerEmail,
    }).lean();
    check(
      "points are refunded once when an order is cancelled",
      refunded === true &&
        refundedTwice === false &&
        balanceAfterRefund?.greenPoints === 500,
      `balance ${balanceAfterRefund?.greenPoints}`,
    );
    check(
      "rejected collection orders were not persisted",
      !(await Order.findOne({ clientRequestId: missingPointRequestId }).lean()) &&
        !(await Order.findOne({ clientRequestId: invalidPointRequestId }).lean()),
    );

    // Packaging return loop: the kitchen logs the return (awarding Green
    // Points once), and the receipt + live counters pick it up.
    const balanceBeforeAward = (
      await User.findOne({ email: customerEmail }).lean()
    )?.greenPoints ?? 0;
    let awarded = false;
    try {
      const { awardReturnPoints } = await import("../src/lib/points");
      awarded = await awardReturnPoints(storedOrder?._id.toString() ?? "");
    } catch {
      awarded = false;
    }
    check("packaging return awards Green Points once", awarded);
    const returnedOrder = await Order.findOne({ clientRequestId }).lean();
    check(
      "packaging return is persisted",
      Boolean(returnedOrder?.packagingReturnedAt),
    );
    let awardedTwice = true;
    try {
      const { awardReturnPoints } = await import("../src/lib/points");
      awardedTwice = await awardReturnPoints(
        storedOrder?._id.toString() ?? "",
      );
    } catch {
      awardedTwice = true;
    }
    const balanceAfterAward = await User.findOne({
      email: customerEmail,
    }).lean();
    check(
      "second return award is a no-op",
      awardedTwice === false &&
        balanceAfterAward?.greenPoints === balanceBeforeAward + 10,
      `balance ${balanceAfterAward?.greenPoints}, expected ${balanceBeforeAward + 10}`,
    );
    if (created.token) {
      const returnedConfirmation = await fetch(
        `${baseUrl}/order/${created.token}`,
      );
      const returnedHtml = await returnedConfirmation.text();
      check(
        "confirmation shows packaging returned",
        returnedHtml.includes("Packaging returned"),
      );
    }
    const sustainabilityResponse = await fetch(`${baseUrl}/sustainability`);
    const sustainabilityHtml = await sustainabilityResponse.text();
    check(
      "sustainability shows live order counters",
      sustainabilityHtml.includes("Live from your orders") &&
        sustainabilityHtml.includes("Packaging returned so far"),
    );
    check(
      "sustainability drops the hard-coded postcode tile",
      !sustainabilityHtml.includes("IP1–5"),
    );

    // Taste profile: a vegan-only profile filters the menu and drives the
    // home-page picks for a signed-in customer.
    await User.updateOne(
      { email: customerEmail },
      {
        $set: {
          taste: {
            spice: "",
            veganOnly: true,
            glutenFreeOnly: false,
            noRawFish: false,
          },
        },
      },
    );
    const menuTasteHtml = await (
      await fetch(`${baseUrl}/menu`, { headers: { cookie: freshCookie } })
    ).text();
    check(
      "menu respects the saved taste profile",
      menuTasteHtml.includes(">Garden Maki<") &&
        !menuTasteHtml.includes(">Salmon Nigiri<"),
    );
    const homeTasteHtml = await (
      await fetch(`${baseUrl}/`, { headers: { cookie: freshCookie } })
    ).text();
    check(
      "home shows picks for the saved taste profile",
      homeTasteHtml.includes("Picked for") &&
        homeTasteHtml.includes(">your taste.<"),
    );
    const accountTasteHtml = await (
      await fetch(`${baseUrl}/account`, { headers: { cookie: freshCookie } })
    ).text();
    check(
      "account has a taste profile section",
      accountTasteHtml.includes("Taste profile"),
    );

    // Repeat ordering: one-tap reorder plus a saved weekly standing order.
    await User.updateOne(
      { email: customerEmail },
      {
        $set: {
          standingOrder: {
            active: true,
            weekday: 4,
            time: "12:30",
            collectionPointId: "manchester",
            items: [{ menuItemId: menuItem._id.toString(), quantity: 2 }],
          },
        },
      },
    );
    const accountRepeatHtml = await (
      await fetch(`${baseUrl}/account`, { headers: { cookie: freshCookie } })
    ).text();
    check(
      "account offers one-tap reorder of the usual",
      accountRepeatHtml.includes("Reorder your usual"),
    );
    check(
      "account summarises the standing weekly order",
      accountRepeatHtml.includes("Thursday") &&
        accountRepeatHtml.includes("Manchester collection"),
    );
    await User.updateOne(
      { email: customerEmail },
      {
        $set: {
          standingOrder: {
            active: true,
            weekday: 4,
            time: "12:30",
            collectionPointId: "manchester",
            items: [
              {
                menuItemId: "custom-maki",
                quantity: 1,
                customMaki: {
                  base: "white-rice",
                  filling: "salmon",
                  sauce: "spicy-mayo",
                  extras: ["sesame"],
                },
              },
            ],
          },
        },
      },
    );
    const accountCustomStandingHtml = await (
      await fetch(`${baseUrl}/account`, { headers: { cookie: freshCookie } })
    ).text();
    check(
      "standing box keeps custom maki lines",
      accountCustomStandingHtml.includes("standing box"),
    );

    const pointsIndex = await fetch(`${baseUrl}/collection-points`);
    const pointsIndexHtml = await pointsIndex.text();
    check(
      "collection points index lists the cities",
      pointsIndex.status === 200 && pointsIndexHtml.includes("Manchester"),
      `got ${pointsIndex.status}`,
    );
    const leedsPage = await fetch(`${baseUrl}/collection-points/leeds`);
    const leedsHtml = await leedsPage.text();
    check(
      "leeds collection point page renders",
      leedsPage.status === 200 && leedsHtml.includes("Leeds"),
      `got ${leedsPage.status}`,
    );
    const offersHtml = await (await fetch(`${baseUrl}/offers`)).text();
    check(
      "offers page has the group planner",
      offersHtml.includes("Feeding"),
    );
  } finally {
    await Order.deleteMany({
      clientRequestId: {
        $in: [
          clientRequestId,
          guestRequestId,
          staleRequestId,
          missingPointRequestId,
          invalidPointRequestId,
          deliveryRequestId,
          cityWrongRequestId,
          cityRightRequestId,
          insufficientPointsRequestId,
          customMakiRequestId,
          tamperedMakiRequestId,
        ],
      },
    });
    await Inquiry.deleteMany({ email: smokeEmail });
    await Testimonial.deleteMany({ email: smokeEmail });
    await User.deleteOne({ email: customerEmail });
    await mongoose.disconnect();
  }

  console.log(
    failures === 0
      ? "\nAll smoke checks passed."
      : `\n${failures} smoke check(s) failed.`,
  );
  process.exitCode = failures === 0 ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
