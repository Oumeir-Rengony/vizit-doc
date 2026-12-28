"use client";

import { useSyncExternalStore } from "react";

import { createDemoDiary } from "./demo-diary";
import type { Diary } from "./types";

// The whole diary lives here, in the memory of the browser tab. There is no
// backend: reloading the page starts again from the demo data. When there is
// one, the actions in this folder are the place to call it.
let diary: Diary | null = null;
const listeners = new Set<() => void>();

export function getDiary(): Diary {
  if (diary === null) {
    diary = createDemoDiary(Date.now());
  }
  return diary;
}

export function updateDiary(changes: Partial<Diary>) {
  diary = { ...getDiary(), ...changes };
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// The demo data depends on the current date, so the pages are built without it.
function getDiaryDuringBuild() {
  return null;
}

/** Null until the page is running in the browser. */
export function useDiaryWhenReady(): Diary | null {
  return useSyncExternalStore(subscribe, getDiary, getDiaryDuringBuild);
}

/** For everything inside DiaryGate, which waits until the diary is ready. */
export function useDiary(): Diary {
  const currentDiary = useDiaryWhenReady();
  if (currentDiary === null) {
    throw new Error("useDiary must be used inside DiaryGate.");
  }
  return currentDiary;
}
