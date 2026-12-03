"use client";

import { useBackKey } from "@/lib/input/useScreenNav";

/** Esc / Backspace → `href` (default /menu) for server-rendered screens. */
export function BackKey({ href = "/menu" }: { href?: string }) {
  useBackKey(href);
  return null;
}
