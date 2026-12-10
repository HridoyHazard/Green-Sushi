import type { Metadata } from "next";
import { CheckCircle2, Info } from "lucide-react";
import { ContentForm } from "@/components/admin/content-form";
import { getSiteContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Site content",
  robots: { index: false, follow: false },
};

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [content, params] = await Promise.all([getSiteContent(), searchParams]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
          Site content
        </p>
        <h1 className="mt-1.5 font-display text-4xl tracking-[-0.04em]">
          Settings & copy.
        </h1>
        <p className="mt-1 text-sm text-sumi/50">
          Update what the public site says, plus the fees and discount used at
          checkout.
        </p>
      </div>

      {params.saved ? (
        <p className="flex items-center gap-2 rounded-xl border border-[#5d7f5a]/20 bg-[#5d7f5a]/10 px-4 py-3 text-xs font-semibold text-[#3f613c]">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Content saved and public pages refreshed.
        </p>
      ) : null}

      <div className="flex gap-2.5 rounded-xl border border-sumi/10 bg-washi/40 px-4 py-3 text-[11px] leading-5 text-sumi/55">
        <Info className="mt-0.5 size-3.5 shrink-0 text-moss" aria-hidden="true" />
        Changes here are live on the website immediately. Fee fields are used by
        the order API, not just the display, so check them carefully.
      </div>

      <ContentForm content={content} />
    </div>
  );
}
