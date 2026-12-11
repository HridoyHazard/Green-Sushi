import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Leaf } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  const { next } = await searchParams;
  const nextPath = safeNextPath(next);

  if (session) redirect(nextPath);

  return (
    <main className="grid min-h-dvh bg-rice lg:grid-cols-[1.05fr_0.95fr]">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <p className="mt-12 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-moss">
            Staff area
          </p>
          <h1 className="mt-3 font-display text-5xl leading-[0.95] tracking-[-0.045em]">
            Kitchen
            <br />
            <em className="text-forest">back office.</em>
          </h1>
          <p className="mt-4 text-sm leading-6 text-sumi/55">
            Sign in to manage orders, the menu, reviews, enquiries and site
            settings.
          </p>

          <LoginForm next={nextPath} />

          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-xs font-semibold text-sumi/45 transition hover:text-forest"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to the website
          </Link>
        </div>
      </div>

      <div className="group relative hidden overflow-hidden bg-forest lg:block">
        <Image
          src="/images/kitchen.jpg"
          alt=""
          fill
          sizes="50vw"
          className="object-cover opacity-70 motion-safe:transition-transform motion-safe:duration-[1200ms] motion-safe:ease-out motion-safe:group-hover:scale-105"
          quality={75}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-sumi via-sumi/30 to-transparent" />
        <div className="absolute inset-x-10 bottom-10 rounded-2xl border border-rice/15 bg-sumi/60 p-6 text-rice backdrop-blur-md">
          <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
            <Leaf className="size-3.5" aria-hidden="true" />
            Green Sushi · Across the UK
          </p>
          <p className="mt-3 font-display text-2xl leading-snug">
            Every order in one place. Nothing printed, nothing lost.
          </p>
          <p className="mt-2 text-xs leading-5 text-rice/50">
            Orders, allergens, stock and reviews stay in the same system the
            kitchen uses.
          </p>
        </div>
      </div>
    </main>
  );
}
