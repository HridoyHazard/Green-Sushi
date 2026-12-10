"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  Settings2,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/inquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/admin/testimonials", label: "Reviews", icon: Star },
  { href: "/admin/content", label: "Site content", icon: Settings2 },
];

export function AdminNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={mobile ? "Admin mobile navigation" : "Admin navigation"}
      className={cn(mobile && "-mx-1 overflow-x-auto pb-1 no-scrollbar")}
    >
      <ul
        className={cn(
          mobile ? "flex min-w-max gap-1" : "space-y-1",
        )}
      >
        {LINKS.map((link) => {
          const active = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl text-sm font-semibold transition",
                  mobile ? "px-3.5 py-2" : "px-3.5 py-2.5",
                  active
                    ? "bg-forest text-rice"
                    : "text-sumi/60 hover:bg-sumi/5 hover:text-sumi",
                )}
              >
                <link.icon className="size-4" aria-hidden="true" />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
