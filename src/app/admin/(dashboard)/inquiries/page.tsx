import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Phone,
  Search,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmForm } from "@/components/admin/confirm-form";
import {
  deleteInquiryAction,
  updateInquiryStatusAction,
} from "@/app/admin/actions";
import {
  INQUIRY_STATUSES,
  type InquiryStatus,
} from "@/lib/constants";
import { getInquiries } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Enquiries",
  robots: { index: false, follow: false },
};

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  read: "Read",
  replied: "Replied",
};

const PAGE_SIZE = 10;

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const status =
    params.status && INQUIRY_STATUSES.includes(params.status as InquiryStatus)
      ? params.status
      : "all";
  const page = Math.max(1, Number(params.page) || 1);

  const { inquiries, total, pages } = await getInquiries({
    query,
    status,
    page,
    limit: PAGE_SIZE,
  });

  const pageHref = (target: number) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (status !== "all") search.set("status", status);
    if (target > 1) search.set("page", String(target));
    const suffix = search.toString();
    return `/admin/inquiries${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
          Enquiries
        </p>
        <h1 className="mt-1.5 font-display text-4xl tracking-[-0.04em]">
          Messages.
        </h1>
        <p className="mt-1 text-sm text-sumi/50">
          {total} message{total === 1 ? "" : "s"} in this view. Reply by email or
          phone, then mark it replied.
        </p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {[
          { value: "all", label: "All" },
          ...INQUIRY_STATUSES.map((value) => ({
            value,
            label: STATUS_LABELS[value],
          })),
        ].map((tab) => (
          <Link
            key={tab.value}
            href={`/admin/inquiries${tab.value === "all" ? "" : `?status=${tab.value}`}`}
            className={
              status === tab.value
                ? "shrink-0 rounded-full bg-forest px-3.5 py-2 text-xs font-bold text-rice"
                : "shrink-0 rounded-full bg-rice px-3.5 py-2 text-xs font-semibold text-sumi/55 ring-1 ring-sumi/10 transition hover:text-sumi"
            }
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <form
        action="/admin/inquiries"
        method="get"
        className="flex gap-2 rounded-2xl border border-sumi/10 bg-rice p-3"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sumi/35"
            aria-hidden="true"
          />
          <label htmlFor="inquiry-search" className="sr-only">
            Search enquiries
          </label>
          <Input
            id="inquiry-search"
            name="q"
            defaultValue={query}
            placeholder="Name, email, subject or message"
            className="h-10 pl-9"
          />
        </div>
        <Button type="submit" className="h-10 shrink-0 px-4">
          Search
        </Button>
        {query || status !== "all" ? (
          <Link
            href="/admin/inquiries"
            className="flex h-10 shrink-0 items-center rounded-full px-3 text-xs font-semibold text-sumi/50 hover:text-sumi"
          >
            Clear
          </Link>
        ) : null}
      </form>

      {inquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sumi/15 bg-rice px-6 py-16 text-center">
          <p className="font-display text-2xl">No messages here.</p>
          <p className="mt-1 text-sm text-sumi/45">
            Enquiries from the contact form land in this inbox.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {inquiries.map((inquiry) => (
            <li
              key={inquiry.id}
              className="rounded-2xl border border-sumi/10 bg-rice p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-bold">{inquiry.name}</span>
                  <Badge
                    variant={
                      inquiry.status === "new"
                        ? "yuzu"
                        : inquiry.status === "replied"
                          ? "success"
                          : "muted"
                    }
                  >
                    {STATUS_LABELS[inquiry.status]}
                  </Badge>
                  <Badge variant="outline">{inquiry.subject}</Badge>
                  <span className="text-[10px] text-sumi/40">
                    {formatDate(inquiry.createdAt)}
                  </span>
                </div>
                <form action={updateInquiryStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={inquiry.id} />
                  <label htmlFor={`inquiry-${inquiry.id}`} className="sr-only">
                    Status for {inquiry.name}
                  </label>
                  <select
                    id={`inquiry-${inquiry.id}`}
                    name="status"
                    defaultValue={inquiry.status}
                    className="h-8 rounded-lg border border-sumi/15 bg-rice px-2 text-[11px] font-semibold"
                  >
                    {INQUIRY_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {STATUS_LABELS[value]}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" size="sm" className="h-8 px-3 text-[11px]">
                    Update
                  </Button>
                </form>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-sumi/65">
                {inquiry.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-sumi/10 pt-3 text-[11px]">
                <a
                  href={`mailto:${inquiry.email}?subject=Re: ${encodeURIComponent(inquiry.subject)}`}
                  className="flex items-center gap-1.5 font-semibold text-forest hover:underline"
                >
                  <Mail className="size-3" aria-hidden="true" />
                  Reply by email
                </a>
                {inquiry.phone ? (
                  <a
                    href={`tel:${inquiry.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-1.5 font-semibold text-sumi/55 hover:text-forest"
                  >
                    <Phone className="size-3" aria-hidden="true" />
                    {inquiry.phone}
                  </a>
                ) : null}
                <span className="text-sumi/35">{inquiry.email}</span>
                <span className="ml-auto">
                  <ConfirmForm
                    action={deleteInquiryAction}
                    fields={{ id: inquiry.id }}
                    title="Delete this enquiry?"
                    description="The message will be removed permanently. Reply by email first if you still need it."
                    confirmLabel="Delete message"
                    destructive
                    trigger={
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 px-2 text-[11px] text-shiso hover:bg-shiso/10"
                      >
                        <Trash2 className="size-3" aria-hidden="true" />
                        Delete
                      </Button>
                    }
                  />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 ? (
        <nav
          aria-label="Enquiry pages"
          className="flex items-center justify-between border-t border-sumi/10 pt-4 text-xs"
        >
          {page > 1 ? (
            <Link
              href={pageHref(page - 1)}
              className="inline-flex items-center gap-1.5 font-semibold text-forest"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sumi/40">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link
              href={pageHref(page + 1)}
              className="inline-flex items-center gap-1.5 font-semibold text-forest"
            >
              Next <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
