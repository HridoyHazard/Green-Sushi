"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Save } from "lucide-react";
import { saveSiteContentAction, type FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SiteContentData } from "@/lib/types";

export function ContentForm({ content }: { content: SiteContentData }) {
  const [state, formAction] = useActionState<FormState, FormData>(
    saveSiteContentAction,
    null,
  );
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-6">
      {state?.error ? (
        <p
          role="alert"
          className="rounded-xl border border-shiso/25 bg-shiso/[0.07] px-4 py-3 text-xs font-medium text-shiso"
        >
          {state.error}
        </p>
      ) : null}

      <section className="rounded-2xl border border-sumi/10 bg-rice p-5 sm:p-6">
        <h2 className="font-display text-xl">Homepage</h2>
        <p className="mt-1 text-[11px] text-sumi/45">
          The announcement sits above the header. The hero copy is the first thing
          visitors read.
        </p>
        <div className="mt-4 space-y-4">
          <div>
            <label className="field-label" htmlFor="content-announcement">
              Announcement bar
            </label>
            <Input
              id="content-announcement"
              name="announcement"
              defaultValue={content.announcement}
              placeholder="Free delivery over £30 · Students save 10%"
              aria-invalid={Boolean(errors.announcement)}
            />
            <FieldError message={errors.announcement?.[0]} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="content-eyebrow">
                Hero eyebrow
              </label>
              <Input
                id="content-eyebrow"
                name="heroEyebrow"
                defaultValue={content.heroEyebrow}
                aria-invalid={Boolean(errors.heroEyebrow)}
              />
              <FieldError message={errors.heroEyebrow?.[0]} />
            </div>
            <div>
              <label className="field-label" htmlFor="content-heroTitle">
                Hero title
              </label>
              <Input
                id="content-heroTitle"
                name="heroTitle"
                defaultValue={content.heroTitle}
                aria-invalid={Boolean(errors.heroTitle)}
              />
              <p className="mt-1 text-[10px] text-sumi/40">
                The first comma splits the line; the rest is shown in italic.
              </p>
              <FieldError message={errors.heroTitle?.[0]} />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="content-heroSubtitle">
              Hero introduction
            </label>
            <Textarea
              id="content-heroSubtitle"
              name="heroSubtitle"
              defaultValue={content.heroSubtitle}
              rows={4}
              aria-invalid={Boolean(errors.heroSubtitle)}
            />
            <FieldError message={errors.heroSubtitle?.[0]} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-sumi/10 bg-rice p-5 sm:p-6">
        <h2 className="font-display text-xl">Contact & hours</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="content-email">
              Email
            </label>
            <Input
              id="content-email"
              name="email"
              type="email"
              defaultValue={content.email}
              aria-invalid={Boolean(errors.email)}
            />
            <FieldError message={errors.email?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="content-phone">
              Phone
            </label>
            <Input
              id="content-phone"
              name="phone"
              type="tel"
              defaultValue={content.phone}
              aria-invalid={Boolean(errors.phone)}
            />
            <FieldError message={errors.phone?.[0]} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="content-address">
              Address shown on the site
            </label>
            <Input
              id="content-address"
              name="address"
              defaultValue={content.address}
              placeholder="Collection points across the UK"
              aria-invalid={Boolean(errors.address)}
            />
            <FieldError message={errors.address?.[0]} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="content-hours">
              Opening hours (one line per row)
            </label>
            <Textarea
              id="content-hours"
              name="openingHours"
              defaultValue={content.openingHours.join("\n")}
              rows={4}
              aria-invalid={Boolean(errors.openingHours)}
            />
            <FieldError message={errors.openingHours?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="content-instagram">
              Instagram URL
            </label>
            <Input
              id="content-instagram"
              name="instagramUrl"
              type="url"
              defaultValue={content.instagramUrl}
              placeholder="https://instagram.com/greensushi"
              aria-invalid={Boolean(errors.instagramUrl)}
            />
            <FieldError message={errors.instagramUrl?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="content-facebook">
              Facebook URL
            </label>
            <Input
              id="content-facebook"
              name="facebookUrl"
              type="url"
              defaultValue={content.facebookUrl}
              placeholder="https://facebook.com/greensushi"
              aria-invalid={Boolean(errors.facebookUrl)}
            />
            <FieldError message={errors.facebookUrl?.[0]} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-sumi/10 bg-rice p-5 sm:p-6">
        <h2 className="font-display text-xl">Delivery & offers</h2>
        <p className="mt-1 text-[11px] text-sumi/45">
          These values are used by checkout to calculate fees and discounts. Money
          is entered in pounds.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="content-deliveryFee">
              Delivery fee (£)
            </label>
            <Input
              id="content-deliveryFee"
              name="deliveryFee"
              type="number"
              step="0.01"
              min="0"
              defaultValue={(content.deliveryFee / 100).toFixed(2)}
              aria-invalid={Boolean(errors.deliveryFee)}
            />
            <FieldError message={errors.deliveryFee?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="content-freeDelivery">
              Free delivery over (£)
            </label>
            <Input
              id="content-freeDelivery"
              name="freeDeliveryThreshold"
              type="number"
              step="0.01"
              min="0"
              defaultValue={(content.freeDeliveryThreshold / 100).toFixed(2)}
              aria-invalid={Boolean(errors.freeDeliveryThreshold)}
            />
            <FieldError message={errors.freeDeliveryThreshold?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="content-minimumOrder">
              Delivery minimum (£)
            </label>
            <Input
              id="content-minimumOrder"
              name="minimumOrder"
              type="number"
              step="0.01"
              min="0"
              defaultValue={(content.minimumOrder / 100).toFixed(2)}
              aria-invalid={Boolean(errors.minimumOrder)}
            />
            <FieldError message={errors.minimumOrder?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="content-studentCode">
              Student code
            </label>
            <Input
              id="content-studentCode"
              name="studentCode"
              defaultValue={content.studentCode}
              aria-invalid={Boolean(errors.studentCode)}
            />
            <FieldError message={errors.studentCode?.[0]} />
          </div>
          <div>
            <label className="field-label" htmlFor="content-studentDiscount">
              Student discount (%)
            </label>
            <Input
              id="content-studentDiscount"
              name="studentDiscount"
              type="number"
              min="0"
              max="50"
              defaultValue={content.studentDiscount}
              aria-invalid={Boolean(errors.studentDiscount)}
            />
            <FieldError message={errors.studentDiscount?.[0]} />
          </div>
          <div className="sm:col-span-3">
            <label className="field-label" htmlFor="content-deliveryNote">
              Delivery note
            </label>
            <Textarea
              id="content-deliveryNote"
              name="deliveryNote"
              defaultValue={content.deliveryNote}
              rows={3}
              aria-invalid={Boolean(errors.deliveryNote)}
            />
            <p className="mt-1 text-[10px] text-sumi/40">
              Shown in the basket and on the checkout summary.
            </p>
            <FieldError message={errors.deliveryNote?.[0]} />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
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
          Save site content
        </>
      )}
    </Button>
  );
}
