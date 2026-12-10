import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MenuForm } from "@/components/admin/menu-form";

export const metadata: Metadata = {
  title: "Add a dish",
  robots: { index: false, follow: false },
};

export default function NewMenuItemPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/menu"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sumi/45 transition hover:text-forest"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to menu
        </Link>
        <h1 className="mt-3 font-display text-4xl tracking-[-0.04em]">
          Add a dish.
        </h1>
        <p className="mt-1 text-sm text-sumi/50">
          Everything here appears on the public menu as soon as it is saved and
          available.
        </p>
      </div>
      <MenuForm />
    </div>
  );
}
