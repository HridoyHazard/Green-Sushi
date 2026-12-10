import type { Metadata } from "next";
import { Check, Eye, EyeOff, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stars } from "@/components/ui/stars";
import { ConfirmForm } from "@/components/admin/confirm-form";
import {
  deleteTestimonialAction,
  setTestimonialApprovalAction,
  setTestimonialFeaturedAction,
} from "@/app/admin/actions";
import { getAllTestimonials } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Reviews",
  robots: { index: false, follow: false },
};

export default async function AdminTestimonialsPage() {
  const testimonials = await getAllTestimonials();
  const pending = testimonials.filter((item) => !item.approved).length;
  const approved = testimonials.filter((item) => item.approved).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
          Reviews
        </p>
        <h1 className="mt-1.5 font-display text-4xl tracking-[-0.04em]">
          The guest book.
        </h1>
        <p className="mt-1 text-sm text-sumi/50">
          {pending} awaiting moderation · {approved} published
        </p>
      </div>

      {testimonials.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sumi/15 bg-rice px-6 py-16 text-center">
          <p className="font-display text-2xl">No reviews yet.</p>
          <p className="mt-1 text-sm text-sumi/45">
            Guest submissions from the reviews page will land here.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {testimonials.map((review) => (
            <li
              key={review.id}
              className="flex h-full flex-col rounded-2xl border border-sumi/10 bg-rice p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Stars rating={review.rating} />
                <div className="flex flex-wrap gap-1.5">
                  {review.pilot ? <Badge variant="yuzu">Pilot feedback</Badge> : null}
                  <Badge variant={review.approved ? "success" : "muted"}>
                    {review.approved ? "Published" : "Pending"}
                  </Badge>
                  {review.featured ? <Badge variant="sage">Featured</Badge> : null}
                </div>
              </div>

              <blockquote className="mt-4 flex-1 font-display text-lg leading-7 text-sumi/80">
                “{review.quote}”
              </blockquote>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-sumi/10 pt-3 text-[11px] text-sumi/45">
                <span>
                  <span className="font-semibold text-sumi">{review.name}</span> ·{" "}
                  {review.location}
                </span>
                <span>{formatDate(review.createdAt, false)}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <form action={setTestimonialApprovalAction}>
                  <input type="hidden" name="id" value={review.id} />
                  <input
                    type="hidden"
                    name="approved"
                    value={review.approved ? "false" : "true"}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant={review.approved ? "outline" : "default"}
                    className="h-8 px-3 text-[11px]"
                  >
                    {review.approved ? (
                      <>
                        <EyeOff className="size-3" aria-hidden="true" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Check className="size-3" aria-hidden="true" />
                        Approve
                      </>
                    )}
                  </Button>
                </form>

                <form action={setTestimonialFeaturedAction}>
                  <input type="hidden" name="id" value={review.id} />
                  <input
                    type="hidden"
                    name="featured"
                    value={review.featured ? "false" : "true"}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-[11px]"
                    disabled={!review.approved && !review.featured}
                  >
                    <Star className="size-3" aria-hidden="true" />
                    {review.featured ? "Unfeature" : "Feature"}
                  </Button>
                </form>

                <ConfirmForm
                  action={deleteTestimonialAction}
                  fields={{ id: review.id }}
                  title="Delete this review?"
                  description="This removes the review permanently, including from the public page. This cannot be undone."
                  confirmLabel="Delete review"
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
            </li>
          ))}
        </ul>
      )}

      <div className="rounded-xl border border-sumi/10 bg-washi/40 px-4 py-3 text-[11px] leading-5 text-sumi/50">
        <Eye className="mr-1.5 inline size-3.5 text-moss" aria-hidden="true" />
        Only approved reviews are public. Featured reviews are prioritised on the
        homepage. Pilot feedback is labelled honestly — do not remove the label
        unless the review came from a paying customer.
      </div>
    </div>
  );
}
