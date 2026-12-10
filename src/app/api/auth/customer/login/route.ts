import { NextResponse } from "next/server";
import {
  createCustomerToken,
  CUSTOMER_COOKIE,
  customerCookieOptions,
} from "@/lib/auth";
import { getRequestIp, isSameOrigin, jsonResponse } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { authenticateUser } from "@/lib/services/auth";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request blocked." }, 403);
  }

  const ipLimit = rateLimit({
    key: `customer-login:ip:${getRequestIp(request)}`,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!ipLimit.success) {
    return jsonResponse(
      { error: "Too many sign-in attempts. Wait a few minutes and try again." },
      429,
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = loginSchema.safeParse(payload);
  if (!parsed.success) {
    return jsonResponse(
      { error: "Enter a valid email address and password." },
      422,
    );
  }

  const { email, password } = parsed.data;

  const emailLimit = rateLimit({
    key: `customer-login:email:${email}`,
    limit: 6,
    windowMs: 10 * 60 * 1000,
  });
  if (!emailLimit.success) {
    return jsonResponse(
      { error: "Too many sign-in attempts. Wait a few minutes and try again." },
      429,
    );
  }

  try {
    const user = await authenticateUser(email, password, "customer");
    if (!user) {
      return jsonResponse({ error: "Email or password is not correct." }, 401);
    }

    const token = await createCustomerToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      ver: user.tokenVersion,
    });

    const response = NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(CUSTOMER_COOKIE, token, customerCookieOptions());
    return response;
  } catch (error) {
    console.error("Customer sign-in failed:", error);
    return jsonResponse(
      { error: "Sign-in is unavailable. Try again shortly." },
      500,
    );
  }
}
