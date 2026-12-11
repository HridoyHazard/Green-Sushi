import Link from "next/link";
import {
  ArrowUpRight,
  Leaf,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { FacebookIcon, InstagramIcon } from "@/components/ui/social-icons";
import { FOOTER_NAV } from "@/lib/nav";
import type { SiteContentData } from "@/lib/types";

export function SiteFooter({ content }: { content: SiteContentData }) {
  return (
    <footer className="relative overflow-hidden bg-forest text-rice">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-8 select-none font-display text-[18rem] leading-none text-rice/[0.035] sm:text-[26rem]"
      >
        緑
      </div>
      <div className="container-page relative">
        <div className="flex flex-col gap-8 border-b border-rice/10 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-md">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-yuzu">
              Made fresh. Left light.
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
              Hungry? The rice is on.
            </h2>
          </div>
          <Link
            href="/menu"
            className="group inline-flex items-center gap-3 self-start rounded-full bg-yuzu px-6 py-4 text-sm font-bold text-sumi transition hover:bg-rice sm:self-auto"
          >
            Order for collection or delivery
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.7fr_1fr_1fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-xs text-sm leading-6 text-rice/60">
              Fresh nigiri, maki and plant-based sushi, delivered or collected
              across the UK. Made in small batches, wrapped without plastic,
              delivered with a little more care.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {content.instagramUrl ? (
                <a
                  href={content.instagramUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Instagram"
                  className="flex size-9 items-center justify-center rounded-full border border-rice/15 text-rice/70 transition hover:border-yuzu hover:text-yuzu"
                >
                  <InstagramIcon className="size-4" />
                </a>
              ) : null}
              {content.facebookUrl ? (
                <a
                  href={content.facebookUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Facebook"
                  className="flex size-9 items-center justify-center rounded-full border border-rice/15 text-rice/70 transition hover:border-yuzu hover:text-yuzu"
                >
                  <FacebookIcon className="size-4" />
                </a>
              ) : null}
              <span className="ml-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-rice/40">
                <Leaf className="size-3 text-yuzu" aria-hidden="true" />
                Plastic-free packaging
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-rice/40">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_NAV.slice(0, 5).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-rice/75 transition hover:text-yuzu"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-rice/40">
              Find us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-rice/70">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-yuzu" aria-hidden="true" />
                <span>{content.address}</span>
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-3.5 shrink-0 text-yuzu" aria-hidden="true" />
                <a href={`tel:${content.phone.replace(/\s/g, "")}`} className="hover:text-yuzu">
                  {content.phone}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-3.5 shrink-0 text-yuzu" aria-hidden="true" />
                <a href={`mailto:${content.email}`} className="hover:text-yuzu">
                  {content.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-rice/40">
              Kitchen hours
            </h3>
            <ul className="mt-4 space-y-1.5 text-sm text-rice/65">
              {content.openingHours.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-rice/40">
              Collection points across the UK, confirmed with every order.
              Delivery available locally — orders over £30 free.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-rice/10 py-6 text-[11px] text-rice/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Green Sushi. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy" className="transition hover:text-rice/75">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-rice/75">
              Terms
            </Link>
            <Link href="/account" className="transition hover:text-rice/75">
              Your account
            </Link>
            <Link href="/admin" className="transition hover:text-rice/75">
              Admin
            </Link>
            <span className="hidden sm:inline">Photography via Unsplash</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
