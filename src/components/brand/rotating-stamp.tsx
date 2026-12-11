import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export function RotatingStamp({
  text = "PLASTIC-FREE · MADE TO ORDER · ACROSS THE UK · ",
  className,
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex size-28 items-center justify-center rounded-full bg-sumi text-rice shadow-xl ring-4 ring-rice sm:size-36",
        className,
      )}
      aria-hidden="true"
    >
      <div className="absolute inset-0 animate-[spin_28s_linear_infinite]">
        <svg viewBox="0 0 100 100" className="size-full">
          <defs>
            <path
              id="stamp-circle"
              d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
              fill="none"
            />
          </defs>
          <text
            className="fill-current text-[6.7px] font-bold"
            style={{ letterSpacing: "1.8px" }}
          >
            <textPath href="#stamp-circle">{text}</textPath>
          </text>
        </svg>
      </div>
      <Leaf className="size-6 text-yuzu" />
    </div>
  );
}
