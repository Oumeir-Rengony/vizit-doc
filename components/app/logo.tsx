import { cn } from "@/lib/utils";

/** The VizitDoc mark and name. The same mark is the browser icon, in `app/icon.svg`. */
export function Logo() {
  return (
    <span className="type-heading flex items-center gap-[0.26em]">
      <LogoMark className="size-[1.15em]" />
      VizitDoc
    </span>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 400" className={cn("shrink-0", className)}>
      <path
        className="fill-logo"
        d="M100 0H300A100 100 0 0 1 400 100V380A20 20 0 0 1 380 400H100A100 100 0 0 1 0 300V100A100 100 0 0 1 100 0Z"
      />
      <circle cx="180" cy="116.5" r="38.5" className="fill-logo-foreground" />
      <path
        className="fill-none stroke-logo-foreground"
        d="M100 193.5L176.5 300L303.5 133.5"
        strokeWidth="56"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
