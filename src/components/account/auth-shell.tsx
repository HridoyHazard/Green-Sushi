import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  image,
  quote,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  image: string;
  quote: string;
  children: ReactNode;
}) {
  return (
    <section className="grid min-h-[calc(100dvh-4.5rem)] bg-rice lg:grid-cols-[1.05fr_0.95fr]">
      <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <p className="rule-label">{eyebrow}</p>
          <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-4 text-sm leading-7 text-sumi/60">{subtitle}</p>

          <div className="mt-8">{children}</div>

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
          src={image}
          alt=""
          fill
          sizes="50vw"
          className="object-cover opacity-70 motion-safe:transition-transform motion-safe:duration-[1200ms] motion-safe:ease-out motion-safe:group-hover:scale-105"
          quality={75}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-sumi via-sumi/35 to-transparent" />
        <div className="absolute inset-x-10 bottom-10 rounded-2xl border border-rice/15 bg-sumi/60 p-6 text-rice backdrop-blur-md">
          <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
            <Leaf className="size-3.5" aria-hidden="true" />
            Green Sushi · Across the UK
          </p>
          <p className="mt-3 font-display text-2xl leading-snug">{quote}</p>
          <p className="mt-2 text-xs leading-5 text-rice/50">
            Keep your delivery details on file and every order in one place.
          </p>
        </div>
      </div>
    </section>
  );
}
