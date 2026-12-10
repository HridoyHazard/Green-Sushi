import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/user";
import type { RegisterInput } from "@/lib/validation";

const DUMMY_HASH =
  "$2b$10$ABezf6YmcPxb07jywMwQ7e9D3VyzfeGoyhPvTdmZERqN7KTgopW8y";

export type AuthRole = "admin" | "customer";

export async function authenticateUser(
  email: string,
  password: string,
  role: AuthRole,
) {
  await connectDB();
  const user = await User.findOne({ email: email.toLowerCase() })
    .select("+passwordHash")
    .lean();

  // Always compare so a missing account is not faster than a wrong password.
  const passwordMatches = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_HASH,
  );

  if (!user || !passwordMatches || user.role !== role) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    tokenVersion: user.tokenVersion ?? 0,
  };
}

export class EmailInUseError extends Error {
  constructor() {
    super("An account with this email already exists.");
    this.name = "EmailInUseError";
  }
}

export async function createCustomerAccount(input: RegisterInput) {
  await connectDB();
  if (await User.exists({ email: input.email })) {
    throw new EmailInUseError();
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name,
    email: input.email,
    phone: input.phone,
    passwordHash,
    role: "customer",
  });

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    tokenVersion: user.tokenVersion ?? 0,
  };
}
