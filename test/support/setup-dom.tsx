import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

import { goTo } from "./fake-router";
import { setScreenWidth } from "./screen-width";

vi.mock("next/navigation", async () => {
  const { fakeNavigation } = await import("./fake-router");
  return fakeNavigation;
});
vi.mock("next/link", async () => {
  const { FakeLink } = await import("./fake-router");
  return { default: FakeLink };
});

const LARGE_SCREEN_WIDTH = 1280;

class FakeResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  goTo("/");
  setScreenWidth(LARGE_SCREEN_WIDTH);

  // jsdom has no layout, so it leaves these out.
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.getAnimations = () => [];
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
