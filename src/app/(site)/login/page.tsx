import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/auth-shell";
import { CustomerLoginForm } from "@/components/account/customer-login-form";
import { getCurrentCustomerSession } from "@/lib/auth";
import { safeCustomerNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Green Sushi account to see your orders.",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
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
      eyebrow="Your account"
      title={
        <>
          Welcome
          <br />
          <em className="text-moss">back.</em>
        </>
      }
      subtitle="Sign in to see past orders, keep your delivery details handy and check out faster."
      image="/images/interior.jpg"
      quote="Your usual table, without the table. Order, collect, repeat."
    >
      <CustomerLoginForm next={nextPath} />
      <p className="mt-6 text-center text-sm text-sumi/55">
        New to Green Sushi?{" "}
        <Link
          href={`/register?next=${encodeURIComponent(nextPath)}`}
          className="font-semibold text-forest underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
