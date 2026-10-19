"use client";

import { useSyncExternalStore } from "react";
import { formatDate } from "@/lib/utils";

function subscribe(onChange: () => void) {
  // Timers are throttled in background tabs and paused while the machine sleeps,
  // so also re-check whenever the page becomes visible or focused again.
  const interval = setInterval(onChange, 60 * 1000);
  document.addEventListener("visibilitychange", onChange);
  window.addEventListener("focus", onChange);
  return () => {
    clearInterval(interval);
    document.removeEventListener("visibilitychange", onChange);
    window.removeEventListener("focus", onChange);
  };
}

function getSnapshot() {
  return formatDate(new Date());
}

/** Today's date (YYYY-MM-DD, local time) that updates when the date rolls over. */
export function useToday(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
