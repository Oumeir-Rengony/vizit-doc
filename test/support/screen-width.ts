import { vi } from "vitest";

const PIXELS_PER_REM = 16;

/** Answers queries such as "(width < 48rem)". Call it before rendering. */
export function setScreenWidth(widthInPixels: number) {
  vi.stubGlobal("matchMedia", (query: string) => {
    const maximum = query.match(/^\(width < (\d+)rem\)$/);
    const matches =
      maximum !== null && widthInPixels < Number(maximum[1]) * PIXELS_PER_REM;

    return {
      matches,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    };
  });
}
