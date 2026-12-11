import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { deleteMenuItemAction, toggleMenuItemAction } from "@/app/admin/actions";
import { MENU_CATEGORIES } from "@/lib/constants";
import { getMenuItems } from "@/lib/data";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Menu",
  robots: { index: false, follow: false },
};

const categoryLabel = (value: string) =>
  MENU_CATEGORIES.find((category) => category.value === value)?.label ?? value;

export default async function AdminMenuPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [items, params] = await Promise.all([
    getMenuItems({ includeUnavailable: true }),
    searchParams,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
            Menu
          </p>
          <h1 className="mt-1.5 font-display text-4xl tracking-[-0.04em]">
            The board.
          </h1>
          <p className="mt-1 text-sm text-sumi/50">
            {items.length} dish{items.length === 1 ? "" : "es"} ·{" "}
            {items.filter((item) => item.available).length} live
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/menu/new">
            <Plus aria-hidden="true" />
            Add a dish
          </Link>
        </Button>
      </div>

      {params.saved ? (
        <p className="flex items-center gap-2 rounded-xl border border-[#5d7f5a]/20 bg-[#5d7f5a]/10 px-4 py-3 text-xs font-semibold text-[#3f613c]">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Dish saved. Public pages have been refreshed.
        </p>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sumi/15 bg-rice px-6 py-16 text-center">
          <p className="font-display text-2xl">The board is empty.</p>
          <p className="mt-1 text-sm text-sumi/45">
            Add the first dish, or run the seed script to load the demo menu.
          </p>
          <Button asChild className="mt-5">
            <Link href="/admin/menu/new">Add a dish</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex gap-4 rounded-2xl border border-sumi/10 bg-rice p-4"
            >
              <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-mist sm:size-28">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="112px"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:hover:scale-110"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-sumi/35">
                      {categoryLabel(item.category)} · #{item.sortOrder}
                    </p>
                    <h2 className="mt-0.5 font-display text-xl leading-tight">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs font-bold tabular-nums text-forest">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <Badge variant={item.available ? "success" : "muted"}>
                    {item.available ? "Live" : "Hidden"}
                  </Badge>
                </div>

                <div className="mt-2 flex flex-wrap gap-1">
                  {item.featured ? <Badge variant="yuzu">Featured</Badge> : null}
                  {item.dietary.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <Button asChild size="sm" variant="outline" className="h-8 px-3 text-[11px]">
                    <Link href={`/admin/menu/${item.id}`}>
                      <Pencil className="size-3" aria-hidden="true" />
                      Edit
                    </Link>
                  </Button>
                  <form action={toggleMenuItemAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      type="hidden"
                      name="available"
                      value={item.available ? "false" : "true"}
                    />
                    <Button
                      type="submit"
                      size="sm"
                      variant="ghost"
                      className="h-8 px-3 text-[11px]"
                    >
                      {item.available ? (
                        <>
                          <EyeOff className="size-3" aria-hidden="true" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="size-3" aria-hidden="true" />
                          Show
                        </>
                      )}
                    </Button>
                  </form>
                  <ConfirmForm
                    action={deleteMenuItemAction}
                    fields={{ id: item.id }}
                    title={`Delete ${item.name}?`}
                    description="This removes the dish permanently. Past orders keep their own copy of the name and price, so order history is unaffected."
                    confirmLabel="Delete dish"
                    destructive
                    trigger={
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 px-3 text-[11px] text-shiso hover:bg-shiso/10"
                      >
                        <Trash2 className="size-3" aria-hidden="true" />
                        Delete
                      </Button>
                    }
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
