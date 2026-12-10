import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn("size-10", className)}
      fill="none"
    >
      <circle cx="24" cy="24" r="22.5" fill="#173A2E" />
      <circle cx="24" cy="24" r="14.5" fill="#FCFAF4" />
      <path
        d="M16 22.5c2.4-4.4 8.1-5.4 12.2-2.2 1.3 1 2.2 2.4 2.8 4.3-4.7 2.7-10.6 1.9-15-2.1Z"
        fill="#E4C46A"
      />
      <circle cx="20" cy="27.5" r="1.5" fill="#BC5A3F" />
      <circle cx="27" cy="28.5" r="1.5" fill="#173A2E" opacity=".85" />
      <path
        d="M32.2 8.6c2.7 2.8 2.8 7 .3 9.7-1.3-4.2-1.7-6.7-.3-9.7Z"
        fill="#E4C46A"
      />
      <path d="M32.7 18.7c-2.1-.5-3.7-1.7-4.7-3.5 2.4-.2 4.1.9 4.7 3.5Z" fill="#E4C46A" />
    </svg>
  );
}

export function Logo({
  className,
  inverted = false,
  compact = false,
}: {
  className?: string;
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-4 focus-visible:ring-offset-rice",
        inverted && "focus-visible:ring-yuzu focus-visible:ring-offset-forest",
        className,
      )}
    >
      <LogoMark className="size-9 transition-transform duration-500 group-hover:rotate-6 sm:size-10" />
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "whitespace-nowrap font-display text-[1.35rem] font-semibold tracking-[-0.03em]",
              inverted ? "text-rice" : "text-sumi",
            )}
          >
            Green Sushi
          </span>
          <span
            className={cn(
              "mt-1 whitespace-nowrap text-[0.55rem] font-bold uppercase tracking-[0.28em]",
              inverted ? "text-rice/55" : "text-sumi/45",
            )}
          >
            Ipswich · Suffolk
          </span>
        </span>
      ) : (
        <span className="sr-only">Green Sushi</span>
      )}
    </Link>
  );
}
