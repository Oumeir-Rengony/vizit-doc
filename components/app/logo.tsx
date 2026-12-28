import { cn } from "@/lib/utils";

/** Also used by the animated mark in the footer. */
export const LOGO_SHAPES = {
  bubble: "M100 0H300A100 100 0 0 1 400 100V380A20 20 0 0 1 380 400H100A100 100 0 0 1 0 300V100A100 100 0 0 1 100 0Z",
  capsuleTop: "M3.6 -20.7H22.2A20.7 20.7 0 0 1 22.2 20.7H3.6Z",
  capsuleBottom: "M-7.6 -16.8H-22.2A16.8 16.8 0 0 0 -22.2 16.8H-7.6Z",
  tick: "M100.2 193.7L176.7 300L303.2 133.6",
  capsuleTransform: "translate(180.1 113.2) rotate(-45)",
};

/** The VizitDocter mark and name. The same mark is the browser icon, in `app/icon.svg`. */
export function Logo() {
  return (
    <span className="type-heading flex items-center gap-[0.26em]">
      <LogoMark className="size-[1.15em]" />
      VizitDocter
    </span>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 400" className={cn("shrink-0", className)}>
      <path
        className="fill-logo"
        d={LOGO_SHAPES.bubble}
      />
      <g transform={LOGO_SHAPES.capsuleTransform}>
        <path
          className="fill-logo-foreground"
          d={LOGO_SHAPES.capsuleTop}
        />
        <path
          className="fill-none stroke-logo-foreground"
          d={LOGO_SHAPES.capsuleBottom}
          strokeWidth="7.9"
        />
      </g>
      <path
        className="fill-none stroke-logo-foreground"
        d={LOGO_SHAPES.tick}
        strokeWidth="56.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
