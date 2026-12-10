import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/auth-shell";
import { CustomerRegisterForm } from "@/components/account/customer-register-form";
import { getCurrentCustomerSession } from "@/lib/auth";
import { safeCustomerNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a Green Sushi account to track your orders.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getCurrentCustomerSession();
  const { next } = await searchParams;
  const nextPath = safeCustomerNextPath(next);

  if (session) redirect(nextPath);

  return (
    <AuthShell
      eyebrow="Join the counter"
      title={
        <>
          A little
          <br />
          <em className="text-moss">closer.</em>
        </>
      }
      subtitle="Create an account to keep your contact and delivery details on file. Guest checkout stays open either way."
      image="/images/prep.jpg"
      quote="Fresh rice, sharp knives, and your usual order already remembered."
    >
      <CustomerRegisterForm next={nextPath} />
      <p className="mt-6 text-center text-sm text-sumi/55">
        Already have an account?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(nextPath)}`}
          className="font-semibold text-forest underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
