"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { INQUIRY_SUBJECTS } from "@/lib/constants";
import { inquirySchema } from "@/lib/validation";

type InquiryInput = z.input<typeof inquirySchema>;
type InquiryValues = z.output<typeof inquirySchema>;

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput, unknown, InquiryValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "General question",
      message: "",
      company: "",
    },
  });

  if (sent) {
    return (
      <div className="rounded-[1.75rem] border border-forest/15 bg-sage/15 p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-moss" aria-hidden="true" />
        <h2 className="mt-4 font-display text-2xl">Message received.</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-sumi/60">
          The kitchen will reply by email, usually within one working day. For
          anything urgent, call us instead.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => setSent(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  async function onSubmit(values: InquiryValues) {
    setServerError("");
    try {
      const response = await fetch("/api/inquiries", {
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
        setServerError(data.error ?? "Message could not be sent.");
        toast.error(data.error ?? "Message could not be sent.");
        return;
      }

      reset();
      setSent(true);
      toast.success("Message sent", {
        description: "We will reply as soon as the kitchen is free.",
      });
    } catch {
      setServerError("Could not reach the kitchen. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="contact-name">
            Name
          </label>
          <Input
            id="contact-name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <label className="field-label" htmlFor="contact-email">
            Email
          </label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <label className="field-label" htmlFor="contact-phone">
            Phone (optional)
          </label>
          <Input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            placeholder="07700 900000"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          <FieldError message={errors.phone?.message} />
        </div>
        <div>
          <label className="field-label" htmlFor="contact-subject">
            Subject
          </label>
          <Select
            id="contact-subject"
            aria-invalid={Boolean(errors.subject)}
            {...register("subject")}
          >
            {INQUIRY_SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </Select>
          <FieldError message={errors.subject?.message} />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="contact-message">
          Message
        </label>
        <Textarea
          id="contact-message"
          placeholder="Tell us what you need — order number, date, allergens, anything useful."
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
        />
        <FieldError message={errors.message?.message} />
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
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
          We only use these details to reply to you.
        </p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <Send aria-hidden="true" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
