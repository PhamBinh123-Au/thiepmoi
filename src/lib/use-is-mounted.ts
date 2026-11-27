"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns false during SSR/initial hydration and true immediately after mount,
 * preventing DOM-mutating browser extensions (e.g. bis_skin_checked) from triggering
 * React hydration mismatch overlays.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
