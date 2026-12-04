"use client";

import { useInputMode } from "@/lib/input/inputMode";
import { KeyCap } from "./KeyCap";
import { PadGlyph, padFor } from "./PadGlyph";

/**
 * Hint caps for one action: key caps for keyboard/mouse, pad glyphs when a
 * controller was the last input (M6 brief §3.1.5). Same 20px cap either way.
 */
export function InputCaps({ keys }: { keys: readonly string[] }) {
  const mode = useInputMode();
  if (mode === "pad") {
    const buttons = padFor(keys);
    if (buttons.length > 0) return <>{buttons.map((b) => <PadGlyph key={b} button={b} />)}</>;
  }
  return <>{keys.map((k) => <KeyCap key={k}>{k}</KeyCap>)}</>;
}
