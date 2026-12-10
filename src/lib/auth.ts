import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { connectDB } from "./db";
import { User } from "./models/user";
import type { AdminSession, CustomerSession } from "./types";

export const SESSION_COOKIE = "gs_admin_session";
export const CUSTOMER_COOKIE = "gs_customer_session";
const ADMIN_SESSION_SECONDS = 60 * 60 * 8;
const CUSTOMER_SESSION_SECONDS = 60 * 60 * 24 * 30;

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  payload: Omit<AdminSession, "role">,
) {
  return new SignJWT({ ...payload, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_SECONDS}s`)
    .setAudience("green-sushi-admin")
    .setIssuer("green-sushi")
    .sign(getSecret());
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      audience: "green-sushi-admin",
      issuer: "green-sushi",
    });

    if (
      payload.role !== "admin" ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Admin",
      role: "admin",
    } satisfies AdminSession;
  } catch {
    return null;
  }
}

export async function createCustomerToken(
  payload: Omit<CustomerSession, "role">,
) {
  return new SignJWT({ ...payload, role: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${CUSTOMER_SESSION_SECONDS}s`)
    .setAudience("green-sushi-customer")
    .setIssuer("green-sushi")
    .sign(getSecret());
}

export async function verifyCustomerToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      audience: "green-sushi-customer",
      issuer: "green-sushi",
    });

    if (
      payload.role !== "customer" ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.ver !== "number"
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Customer",
      role: "customer",
      ver: payload.ver,
    } satisfies CustomerSession;
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCustomerSession() {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  return verifyCustomerToken(token);
}

async function customerSessionIsCurrent(session: CustomerSession) {
  try {
    await connectDB();
    const user = await User.findById(session.sub)
      .select("role tokenVersion")
      .lean();
    return Boolean(
      user &&
        user.role === "customer" &&
        (user.tokenVersion ?? 0) === session.ver,
    );
  } catch {
    return false;
  }
}

export async function getCurrentCustomerSession() {
  const session = await getCustomerSession();
  if (!session) return null;
  return (await customerSessionIsCurrent(session)) ? session : null;
}

export async function requireAdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function requireAdminAction() {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function requireCustomerPage(nextPath = "/account") {
  const session = await getCurrentCustomerSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return session;
}

export async function requireCustomerAction() {
  const session = await getCurrentCustomerSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  };
}

export function customerCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CUSTOMER_SESSION_SECONDS,
  };
}
