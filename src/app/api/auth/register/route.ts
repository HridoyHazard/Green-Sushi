import { NextResponse } from "next/server";
import {
  createCustomerToken,
  CUSTOMER_COOKIE,
  customerCookieOptions,
} from "@/lib/auth";
import { getRequestIp, isSameOrigin, jsonResponse } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import {
  createCustomerAccount,
  EmailInUseError,
} from "@/lib/services/auth";
import { fieldErrors, registerSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request blocked." }, 403);
  }

  const limit = rateLimit({
    key: `register:ip:${getRequestIp(request)}`,
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.success) {
    return jsonResponse(
      { error: "Too many accounts created from this connection. Try again later." },
      429,
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = registerSchema.safeParse(payload);
  if (!parsed.success) {
    return jsonResponse(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: fieldErrors(parsed.error),
      },
      422,
    );
  }

  try {
    const user = await createCustomerAccount(parsed.data);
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
    if (error instanceof EmailInUseError) {
      return jsonResponse(
        {
          error: "An account with this email already exists. Sign in instead.",
          fieldErrors: { email: ["This email is already registered"] },
        },
        409,
      );
    }

    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return jsonResponse(
        {
          error: "An account with this email already exists. Sign in instead.",
          fieldErrors: { email: ["This email is already registered"] },
        },
        409,
      );
    }

    console.error("Account creation failed:", error);
    return jsonResponse(
      { error: "Could not create your account. Try again shortly." },
      500,
    );
  }
}
