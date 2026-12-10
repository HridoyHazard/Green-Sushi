"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center bg-rice px-6 py-16">
      <div className="mx-auto w-full max-w-lg text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-shiso/10 text-shiso">
          <TriangleAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-display text-4xl leading-tight tracking-[-0.04em]">
          The kitchen hit a snag.
        </h1>
        <p className="mt-3 text-sm leading-7 text-sumi/60">
          Something went wrong loading this page. Your basket is still saved in
          your browser. Try again, or head back to the menu.
        </p>
        {error.digest ? (
          <p className="mt-2 font-mono text-[10px] text-sumi/35">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Button type="button" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/menu">
              <ArrowLeft aria-hidden="true" />
              Back to menu
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
