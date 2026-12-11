"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { saveMenuItemAction, type FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ALLERGENS,
  COLLECTION_POINTS,
  DIETARY_TAGS,
  MENU_CATEGORIES,
} from "@/lib/constants";
import type { MenuItemData } from "@/lib/types";

const IMAGE_SUGGESTIONS = [
  "/images/hero-nigiri.jpg",
  "/images/salmon-roll.jpg",
  "/images/maki-board.jpg",
  "/images/hand-roll.jpg",
  "/images/sushi-board.jpg",
  "/images/inari.jpg",
  "/images/sushi-tray.jpg",
  "/images/nigiri-close.jpg",
  "/images/aburi.jpg",
  "/images/sashimi.jpg",
  "/images/nigiri-box.jpg",
  "/images/garden-bowl.jpg",
  "/images/salmon-plate.jpg",
  "/images/home-set.jpg",
  "/images/platter.jpg",
  "/images/single-nigiri.jpg",
];

export function MenuForm({ item }: { item?: MenuItemData }) {
  const [state, formAction] = useActionState<FormState, FormData>(
    saveMenuItemAction,
    null,
  );
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-6">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      {state?.error ? (
        <p
          role="alert"
          className="rounded-xl border border-shiso/25 bg-shiso/[0.07] px-4 py-3 text-xs font-medium text-shiso"
        >
          {state.error}
        </p>
      ) : null}

      <section className="rounded-2xl border border-sumi/10 bg-rice p-5 sm:p-6">
        <h2 className="font-display text-xl">The dish</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="menu-name">
              Name
            </label>
            <Input
              id="menu-name"
              name="name"
              defaultValue={item?.name}
              placeholder="The House Roll"
              aria-invalid={Boolean(errors.name)}
            />
            <FieldError message={errors.name?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="menu-slug">
              Slug
            </label>
            <Input
              id="menu-slug"
              name="slug"
              defaultValue={item?.slug}
              placeholder="house-roll"
              aria-invalid={Boolean(errors.slug)}
            />
            <p className="mt-1 text-[10px] text-sumi/40">
              Lowercase words with hyphens, used in links.
            </p>
            <FieldError message={errors.slug?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="menu-jpName">
              Japanese name (optional)
            </label>
            <Input
              id="menu-jpName"
              name="jpName"
              defaultValue={item?.jpName}
              placeholder="ハウスロール"
            />
            <FieldError message={errors.jpName?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="menu-category">
              Category
            </label>
            <Select
              id="menu-category"
              name="category"
              defaultValue={item?.category ?? "signature-rolls"}
              aria-invalid={Boolean(errors.category)}
            >
              {MENU_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </Select>
            <FieldError message={errors.category?.[0]} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="menu-description">
              Description
            </label>
            <Textarea
              id="menu-description"
              name="description"
              defaultValue={item?.description}
              placeholder="What is in it, how it is made, what makes it worth ordering."
              aria-invalid={Boolean(errors.description)}
            />
            <FieldError message={errors.description?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="menu-price">
              Price (£)
            </label>
            <Input
              id="menu-price"
              name="price"
              type="number"
              step="0.01"
              min="1"
              max="200"
              defaultValue={item ? (item.price / 100).toFixed(2) : ""}
              placeholder="11.50"
              aria-invalid={Boolean(errors.price)}
            />
            <FieldError message={errors.price?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="menu-spiceLevel">
              Spice level
            </label>
            <Select
              id="menu-spiceLevel"
              name="spiceLevel"
              defaultValue={String(item?.spiceLevel ?? 0)}
              aria-invalid={Boolean(errors.spiceLevel)}
            >
              <option value="0">None</option>
              <option value="1">Mild</option>
              <option value="2">Medium</option>
              <option value="3">Hot</option>
            </Select>
            <FieldError message={errors.spiceLevel?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="menu-collectionPoint">
              Collection point only (optional)
            </label>
            <Select
              id="menu-collectionPoint"
              name="collectionPointId"
              defaultValue={item?.collectionPointId ?? ""}
              aria-invalid={Boolean(errors.collectionPointId)}
            >
              <option value="">Available everywhere</option>
              {COLLECTION_POINTS.map((point) => (
                <option key={point.id} value={point.id}>
                  {point.label} only
                </option>
              ))}
            </Select>
            <p className="mt-1 text-[10px] text-sumi/40">
              City rolls can only be collected from this point.
            </p>
            <FieldError message={errors.collectionPointId?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="menu-sortOrder">
              Sort order
            </label>
            <Input
              id="menu-sortOrder"
              name="sortOrder"
              type="number"
              min="0"
              max="999"
              defaultValue={item?.sortOrder ?? 0}
              aria-invalid={Boolean(errors.sortOrder)}
            />
            <p className="mt-1 text-[10px] text-sumi/40">
              Lower numbers appear first within a category.
            </p>
            <FieldError message={errors.sortOrder?.[0]} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="menu-image">
              Image path
            </label>
            <Input
              id="menu-image"
              name="image"
              defaultValue={item?.image}
              placeholder="/images/platter.jpg"
              list="menu-image-options"
              aria-invalid={Boolean(errors.image)}
            />
            <datalist id="menu-image-options">
              {IMAGE_SUGGESTIONS.map((image) => (
                <option key={image} value={image} />
              ))}
            </datalist>
            <p className="mt-1 text-[10px] text-sumi/40">
              Use a file already in public/images, e.g. /images/platter.jpg.
              Uploads are added to the project, then referenced here.
            </p>
            <FieldError message={errors.image?.[0]} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-sumi/10 bg-rice p-5 sm:p-6">
        <h2 className="font-display text-xl">Dietary & allergens</h2>
        <fieldset className="mt-4">
          <legend className="field-label">Dietary tags</legend>
          <div className="flex flex-wrap gap-2">
            {DIETARY_TAGS.map((tag) => (
              <label
                key={tag.value}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-sumi/15 bg-washi/40 px-3.5 py-2 text-xs font-semibold has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-rice"
              >
                <input
                  type="checkbox"
                  name="dietary"
                  value={tag.value}
                  defaultChecked={item?.dietary.includes(tag.value)}
                  className="sr-only"
                />
                {tag.label}
              </label>
            ))}
          </div>
          <FieldError message={errors.dietary?.[0]} />
        </fieldset>

        <fieldset className="mt-5">
          <legend className="field-label">Allergens present</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ALLERGENS.map((allergen) => (
              <label
                key={allergen}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-sumi/10 bg-washi/30 px-3 py-2.5 text-xs font-semibold has-[:checked]:border-forest/30 has-[:checked]:bg-sage/15"
              >
                <input
                  type="checkbox"
                  name="allergens"
                  value={allergen}
                  defaultChecked={item?.allergens.includes(allergen)}
                  className="size-3.5 accent-forest"
                />
                {allergen}
              </label>
            ))}
          </div>
          <FieldError message={errors.allergens?.[0]} />
        </fieldset>
      </section>

      <section className="rounded-2xl border border-sumi/10 bg-rice p-5 sm:p-6">
        <h2 className="font-display text-xl">Visibility</h2>
        <div className="mt-4 space-y-3">
          <label className="flex items-start gap-3 rounded-xl border border-sumi/10 p-3.5">
            <input
              type="checkbox"
              name="available"
              defaultChecked={item?.available ?? true}
              className="mt-0.5 size-4 accent-forest"
            />
            <span>
              <span className="block text-sm font-semibold">Available to order</span>
              <span className="block text-[11px] text-sumi/45">
                Uncheck when sold out; it stays in the admin but leaves the public
                menu.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-sumi/10 p-3.5">
            <input
              type="checkbox"
              name="dailySpecial"
              defaultChecked={item?.dailySpecial ?? false}
              className="mt-0.5 size-4 accent-forest"
            />
            <span>
              <span className="block text-sm font-semibold">Today&apos;s special</span>
              <span className="block text-[11px] text-sumi/45">
                Shown in the daily special banner on the home page and menu
                (with a sold-out state when unavailable).
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-sumi/10 p-3.5">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={item?.featured ?? false}
              className="mt-0.5 size-4 accent-forest"
            />
            <span>
              <span className="block text-sm font-semibold">Featured on the homepage</span>
              <span className="block text-[11px] text-sumi/45">
                The first three featured dishes are shown in the signature section.
              </span>
            </span>
          </label>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href="/admin/menu"
          className="inline-flex h-11 items-center justify-center rounded-full border border-sumi/15 px-5 text-sm font-semibold text-sumi/60 transition hover:border-forest hover:text-forest"
        >
          Cancel
        </Link>
        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" aria-hidden="true" />
          Saving…
        </>
      ) : (
        <>
          <Save aria-hidden="true" />
          Save dish
        </>
      )}
    </Button>
  );
}
