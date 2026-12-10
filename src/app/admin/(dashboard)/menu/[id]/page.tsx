import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MenuForm } from "@/components/admin/menu-form";
import { getMenuItemById } from "@/lib/data";

export const metadata: Metadata = {
  title: "Edit dish",
  robots: { index: false, follow: false },
};

export default async function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getMenuItemById(id);
  if (!item) notFound();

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
          Edit {item.name}.
        </h1>
        <p className="mt-1 text-sm text-sumi/50">
          Changes go live as soon as you save.
        </p>
      </div>
      <MenuForm item={item} />
    </div>
  );
}
