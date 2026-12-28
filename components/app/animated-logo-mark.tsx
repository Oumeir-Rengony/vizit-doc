"use client";

import { type AnimationEvent, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { LOGO_SHAPES } from "./logo";

/**
 * The logo mark, whose capsule opens and pours into the tick. It plays each
 * time it scrolls into view and when pointed at, then rests as the normal logo.
 * The movement is in `app/globals.css`.
 */
export function AnimatedLogoMark({ className }: { className?: string }) {
  const markRef = useRef<SVGSVGElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const mark = markRef.current;
    if (mark === null) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsPlaying(entry.isIntersecting),
      { threshold: 0.6 },
    );
    observer.observe(mark);
    return () => observer.disconnect();
  }, []);

  function handleAnimationEnd(event: AnimationEvent) {
    // The two halves of the capsule finish last.
    if (event.animationName === "capsule-top-open") {
      setIsPlaying(false);
    }
  }

  return (
    <svg
      ref={markRef}
      aria-hidden
      viewBox="0 0 400 400"
      data-playing={isPlaying ? "" : undefined}
      onPointerEnter={() => setIsPlaying(true)}
      onAnimationEnd={handleAnimationEnd}
      className={cn("logo-animation shrink-0", className)}
    >
      <path className="fill-logo" d={LOGO_SHAPES.bubble} />
      <g className="fill-logo-foreground">
        <circle className="logo-dot" cx="190" cy="218.3" r="9.1" />
        <circle className="logo-dot" cx="168.4" cy="188.2" r="7" />
        <circle className="logo-dot" cx="198.4" cy="165" r="10.4" />
        <circle className="logo-dot" cx="219.9" cy="144.9" r="5.8" />
        <circle className="logo-dot" cx="195" cy="126.7" r="7.9" />
      </g>
      <g className="logo-capsule-top">
        <path
          className="fill-logo-foreground"
          transform={LOGO_SHAPES.capsuleTransform}
          d={LOGO_SHAPES.capsuleTop}
        />
      </g>
      <g className="logo-capsule-bottom">
        <path
          className="fill-none stroke-logo-foreground"
          transform={LOGO_SHAPES.capsuleTransform}
          d={LOGO_SHAPES.capsuleBottom}
          strokeWidth="7.9"
        />
      </g>
      <path
        className="logo-tick fill-none stroke-logo-foreground"
        d={LOGO_SHAPES.tick}
        strokeWidth="56.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
