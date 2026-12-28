"use client";

import { useSyncExternalStore } from "react";

import { MINUTE_MS } from "./time";

const REFRESH_MS = MINUTE_MS / 2;

let currentTime: number | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function refresh() {
  currentTime = Date.now();
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    timer = setInterval(refresh, REFRESH_MS);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      // The next screen that needs the time must not start with an old one.
      currentTime = null;
    }
  };
}

function getCurrentTime() {
  if (currentTime === null) {
    currentTime = Date.now();
  }
  return currentTime;
}

// Never shown, because DiaryGate only renders the screens in the browser.
function getTimeDuringBuild() {
  return 0;
}

/** The current time, kept up to date while the screen is open. */
export function useNow(): number {
  return useSyncExternalStore(subscribe, getCurrentTime, getTimeDuringBuild);
}
