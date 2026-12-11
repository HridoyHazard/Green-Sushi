"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { testimonialSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

type TestimonialInput = z.input<typeof testimonialSchema>;
type TestimonialValues = z.output<typeof testimonialSchema>;

export function TestimonialForm({ dishes = [] }: { dishes?: string[] }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TestimonialInput, unknown, TestimonialValues>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: {
      name: "",
      location: "",
      dish: "",
      imageUrl: "",
      email: "",
      rating: 5,
      quote: "",
      company: "",
    },
  });

  if (sent) {
    return (
      <div className="rounded-[1.75rem] border border-forest/15 bg-sage/15 p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-moss" aria-hidden="true" />
        <h2 className="mt-4 font-display text-2xl">Thank you.</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-sumi/60">
          Your review is with the kitchen for moderation. Approved reviews appear
          on this page — we do not edit the words or publish without checking.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => setSent(false)}
        >
          Leave another review
        </Button>
      </div>
    );
  }

  async function onSubmit(values: TestimonialValues) {
    setServerError("");
    try {
      const response = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          for (const [path, messages] of Object.entries(data.fieldErrors)) {
            if (messages[0]) {
              setError(path as Parameters<typeof setError>[0], {
                message: messages[0],
              });
            }
          }
        }
        setServerError(data.error ?? "Review could not be saved.");
        toast.error(data.error ?? "Review could not be saved.");
        return;
      }

      reset();
      setSent(true);
      toast.success("Review submitted", {
        description: "It will appear once the kitchen has moderated it.",
      });
    } catch {
      setServerError("Could not reach the kitchen. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="review-name">
            Name
          </label>
          <Input
            id="review-name"
            autoComplete="name"
            placeholder="First name and initial is fine"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <label className="field-label" htmlFor="review-location">
            Where are you based?
          </label>
          <Input
            id="review-location"
            placeholder="London"
            aria-invalid={Boolean(errors.location)}
            {...register("location")}
          />
          <FieldError message={errors.location?.message} />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="review-email">
          Email (optional, never published)
        </label>
        <Input
          id="review-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="review-dish">
            Dish (optional)
          </label>
          <Select id="review-dish" aria-invalid={Boolean(errors.dish)} {...register("dish")}>
            <option value="">General feedback</option>
            {dishes.map((dish) => (
              <option key={dish} value={dish}>
                {dish}
              </option>
            ))}
          </Select>
          <FieldError message={errors.dish?.message} />
        </div>
        <div>
          <label className="field-label" htmlFor="review-photo">
            Photo link (optional)
          </label>
          <Input
            id="review-photo"
            type="url"
            placeholder="https://…"
            aria-invalid={Boolean(errors.imageUrl)}
            {...register("imageUrl")}
          />
          <FieldError message={errors.imageUrl?.message} />
        </div>
      </div>

      <fieldset>
        <legend className="field-label">Your rating</legend>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => field.onChange(value)}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  aria-pressed={field.value === value}
                  className="rounded-full p-1 transition hover:scale-110"
                >
                  <Star
                    className={cn(
                      "size-7",
                      value <= field.value
                        ? "fill-yuzu text-yuzu"
                        : "fill-transparent text-sumi/20",
                    )}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-sumi/50">
                {field.value} / 5
              </span>
            </div>
          )}
        />
        <FieldError message={errors.rating?.message} />
      </fieldset>

      <div>
        <label className="field-label" htmlFor="review-quote">
          Your review
        </label>
        <Textarea
          id="review-quote"
          placeholder="What did you order, and how was it? Please keep it to your own experience."
          aria-invalid={Boolean(errors.quote)}
          {...register("quote")}
        />
        <FieldError message={errors.quote?.message} />
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="review-company">Company</label>
        <input
          id="review-company"
          tabIndex={-1}
          autoComplete="off"
          {...register("company")}
        />
      </div>

      {serverError ? (
        <p
          role="alert"
          className="rounded-xl border border-shiso/25 bg-shiso/[0.07] px-4 py-3 text-xs font-medium text-shiso"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-5 text-sumi/45">
          Reviews are moderated. We only publish feedback from real orders or
          tasting sessions.
        </p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            "Submit review"
          )}
        </Button>
      </div>
    </form>
  );
}
