import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AdminNav } from "./admin-nav";
import { logoutAction } from "@/app/admin/actions";
import type { AdminSession } from "@/lib/types";
import { getInitials } from "@/lib/utils";

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-washi/35">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sumi/10 bg-rice lg:flex">
        <div className="border-b border-sumi/10 px-5 py-5">
          <Logo />
          <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.22em] text-moss">
            Kitchen back office
          </p>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <AdminNav />
          <div className="mt-6 border-t border-sumi/10 pt-4">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-sumi/55 transition hover:bg-sumi/5 hover:text-sumi"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              View live site
            </Link>
          </div>
        </div>
        <div className="border-t border-sumi/10 p-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-forest font-display text-xs font-semibold text-rice">
              {getInitials(session.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{session.name}</p>
              <p className="truncate text-[10px] text-sumi/45">{session.email}</p>
            </div>
          </div>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-sumi/10 px-3 py-2 text-xs font-semibold text-sumi/55 transition hover:border-shiso/30 hover:text-shiso"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-sumi/10 bg-rice/95 backdrop-blur supports-[backdrop-filter]:bg-rice/85">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-7">
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <p className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-sumi/35 lg:block">
              Green Sushi · Operations
            </p>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                target="_blank"
                rel="noreferrer noopener"
                className="hidden items-center gap-1.5 rounded-full border border-sumi/10 px-3 py-1.5 text-[11px] font-semibold text-sumi/55 transition hover:border-forest/30 hover:text-forest sm:inline-flex"
              >
                Live site
                <ExternalLink className="size-3" aria-hidden="true" />
              </Link>
              <form action={logoutAction} className="lg:hidden">
                <button
                  type="submit"
                  className="rounded-full border border-sumi/10 p-2 text-sumi/55"
                  aria-label="Sign out"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
          <div className="border-t border-sumi/5 px-4 py-2 lg:hidden">
            <AdminNav mobile />
          </div>
        </header>

        <main className="px-4 py-6 sm:px-7 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
