"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useCart } from "@/components/cart/cart-provider";
import { MAIN_NAV } from "@/lib/nav";
import type { SiteContentData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function SiteHeader({ content }: { content: SiteContentData }) {
  const pathname = usePathname();
  const { count, setOpen, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Close the mobile drawer after a route change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {content.announcement ? (
        <div className="bg-forest px-4 py-2.5 text-center text-[0.67rem] font-semibold uppercase tracking-[0.13em] text-rice/90">
          <Link href="/offers" className="transition hover:text-yuzu">
            {content.announcement}
          </Link>
        </div>
      ) : null}

      <header
        className={cn(
          "sticky top-0 z-50 border-b border-sumi/10 bg-rice/92 transition-shadow duration-300 supports-[backdrop-filter]:bg-rice/80 supports-[backdrop-filter]:backdrop-blur-xl",
          scrolled && "shadow-[0_8px_30px_-20px_rgba(18,33,27,0.45)]",
        )}
      >
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main navigation" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {MAIN_NAV.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-colors hover:text-forest",
                        active ? "text-forest" : "text-sumi/65",
                      )}
                    >
                      {item.label}
                      {active ? (
                        <span className="absolute inset-x-3.5 -bottom-0.5 h-px bg-forest" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/account"
              className="flex size-10 items-center justify-center rounded-full text-sumi transition hover:bg-sumi/5"
              aria-label="Your account"
            >
              <UserRound className="size-[1.15rem]" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="relative flex size-10 items-center justify-center rounded-full text-sumi transition hover:bg-sumi/5"
              aria-label={`Open basket, ${hydrated ? count : 0} items`}
            >
              <ShoppingBag className="size-[1.15rem]" aria-hidden="true" />
              {hydrated && count > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex size-[1.1rem] items-center justify-center rounded-full bg-shiso text-[9px] font-bold text-white">
                  {count > 9 ? "9+" : count}
                </span>
              ) : null}
            </button>

            <div className="hidden sm:block">
              <Link
                href="/menu"
                className={buttonVariants({
                  size: "sm",
                  className: "h-10 px-5",
                })}
              >
                Order now
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>

            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="flex size-10 items-center justify-center rounded-full text-sumi transition hover:bg-sumi/5 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </button>
              </DialogTrigger>
              <DialogContent
                hideClose
                className="left-0 top-0 flex h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-none border-0 bg-rice p-0 data-[state=open]:animate-[drawer-in_260ms_cubic-bezier(0.22,1,0.36,1)]"
              >
                <div className="flex items-center justify-between border-b border-sumi/10 px-5 py-3.5">
                  <Logo />
                  <DialogClose asChild>
                    <button
                      type="button"
                      className="flex size-10 items-center justify-center rounded-full text-sumi transition hover:bg-sumi/5"
                    >
                      <X className="size-5" aria-hidden="true" />
                      <span className="sr-only">Close menu</span>
                    </button>
                  </DialogClose>
                </div>
                <div className="flex flex-1 flex-col px-5 py-6">
                  <DialogTitle className="sr-only">Site navigation</DialogTitle>
                  <DialogDescription className="sr-only">
                    Links to the Green Sushi website.
                  </DialogDescription>
                  <nav aria-label="Mobile navigation">
                    <ul className="divide-y divide-sumi/10">
                      {MAIN_NAV.map((item, index) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="flex items-baseline justify-between py-4"
                          >
                            <span className="font-display text-3xl tracking-tight">
                              {item.label}
                            </span>
                            <span className="text-[10px] font-semibold tracking-widest text-sumi/35">
                              0{index + 1}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                  <div className="mt-6 flex flex-col gap-2">
                    <DialogClose asChild>
                      <Link
                        href="/menu"
                        className={buttonVariants({
                          size: "lg",
                          className: "w-full",
                        })}
                      >
                        Order now
                        <ArrowUpRight aria-hidden="true" />
                      </Link>
                    </DialogClose>
                    <DialogClose asChild>
                      <Link
                        href="/contact"
                        className={buttonVariants({
                          variant: "outline",
                          size: "lg",
                          className: "w-full",
                        })}
                      >
                        Find us
                      </Link>
                    </DialogClose>
                    <DialogClose asChild>
                      <Link
                        href="/account"
                        className="mt-2 inline-flex items-center justify-center gap-2 py-2 text-xs font-semibold text-sumi/55 transition hover:text-forest"
                      >
                        <UserRound className="size-3.5" aria-hidden="true" />
                        Your account
                      </Link>
                    </DialogClose>
                  </div>
                  <div className="mt-auto pt-8 text-xs leading-6 text-sumi/50">
                    <p className="font-semibold text-sumi">{content.address}</p>
                    {content.openingHours.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
    </>
  );
}
