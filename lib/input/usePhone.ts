"use client";

import { useSyncExternalStore } from "react";

const PHONE = "(max-width: 767px)";

/** True below 768px (the phone accordion layouts). False on the server. */
export function usePhone(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(PHONE);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}
