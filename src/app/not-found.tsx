import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Leaf } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-rice">
      <div className="container-page flex items-center justify-between py-6">
        <Logo />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sumi/45 transition hover:text-forest"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Home
        </Link>
      </div>

      <div className="container-page relative flex flex-1 items-center py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-0 select-none font-display text-[18rem] leading-none text-forest/[0.04] sm:text-[28rem]"
        >
          無
        </div>
        <div className="relative max-w-xl">
          <p className="rule-label">404 · Not on the menu</p>
          <h1 className="mt-5 font-display text-5xl leading-[0.95] tracking-[-0.045em] sm:text-7xl">
            This page
            <br />
            <em className="text-moss">went missing.</em>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-sumi/60">
            The roll may have sold out, the link may be old, or the kitchen moved
            something. The rest of the menu is still where it should be.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/menu" className={buttonVariants()}>
              <Leaf aria-hidden="true" />
              See the menu
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className={buttonVariants({ variant: "outline" })}
            >
              Contact the kitchen
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
