import type { ComponentProps, MouseEvent } from "react";
import { useSyncExternalStore } from "react";

// Stands in for the router of Next.js, which needs a running app. Links and
// router.push change this address, and the screens read it again.

let address = "/";
const listeners = new Set<() => void>();

export function goTo(newAddress: string) {
  address = newAddress;
  for (const listener of listeners) {
    listener();
  }
}

export function getAddress(): string {
  return address;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useAddress(): URL {
  const currentAddress = useSyncExternalStore(subscribe, getAddress);
  return new URL(currentAddress, "http://localhost");
}

const router = { push: goTo };

export const fakeNavigation = {
  useRouter: () => router,
  usePathname: () => useAddress().pathname,
  useSearchParams: () => useAddress().searchParams,
};

type FakeLinkProps = ComponentProps<"a"> & { href: string; scroll?: boolean };

export function FakeLink({ href, scroll, ...props }: FakeLinkProps) {
  function handleClick(event: MouseEvent) {
    event.preventDefault();
    goTo(href);
  }

  return (
    <a
      {...props}
      href={href}
      data-scroll={scroll}
      onClick={handleClick}
    />
  );
}
