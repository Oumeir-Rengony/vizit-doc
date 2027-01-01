"use client";

import { useSyncExternalStore } from "react";

// The screens that use this are only rendered in the browser.
function getMatchDuringBuild() {
  return false;
}

/** Whether the screen matches, such as "(width < 64rem)", kept up to date. */
export function useMediaQuery(query: string): boolean {
  function subscribe(listener: () => void) {
    const mediaQuery = window.matchMedia(query);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }

  function getMatch() {
    return window.matchMedia(query).matches;
  }

  return useSyncExternalStore(subscribe, getMatch, getMatchDuringBuild);
}
