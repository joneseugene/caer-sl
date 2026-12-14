"use client";

import { useLayoutEffect, useState } from "react";

/**
 * Next.js keeps a page you leave alive in the background, with everything typed
 * into it. Give this as the `key` of a form that should start again instead
 * when someone comes back to it.
 */
export function useFreshOnReturn(): number {
  const [visit, setVisit] = useState(0);
  // Effects are cleaned up when the page is hidden, not only when it is removed.
  useLayoutEffect(() => () => setVisit((n) => n + 1), []);
  return visit;
}
