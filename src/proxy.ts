import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const CUSTOMER_COOKIE = "gs_customer_session";

async function hasCustomerSession(token: string | undefined) {
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return false;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { audience: "green-sushi-customer", issuer: "green-sushi" },
    );
    return payload.role === "customer" && typeof payload.sub === "string";
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_COOKIE)?.value;
  if (await hasCustomerSession(token)) {
    return NextResponse.next();
  }

  const login = new URL("/login", request.url);
  login.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/account/:path*"],
};
