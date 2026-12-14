"use client";

import { useState, useTransition } from "react";
import { useToast } from "@/components/ui";
import type { ActionResult } from "./actions";

/**
 * Runs a questionnaire change and says how it went. `error` is for a dialog to
 * show; without one open, pass `toastErrors`.
 */
export function useChange({ toastErrors = false } = {}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function run(change: () => Promise<ActionResult<unknown>>, done: string, onDone?: () => void) {
    setError(undefined);
    startTransition(async () => {
      const result = await change();
      if (result.ok) {
        toast(done);
        onDone?.();
      } else if (toastErrors) toast(result.message, "error");
      else setError(result.message);
    });
  }

  return { run, pending, error, clearError: () => setError(undefined) };
}
