/**
 * True when a content value is real, user-facing content.
 * False for undefined, null, empty/whitespace strings, strings starting with
 * "TODO" (any case), and arrays with no filled entries.
 */
export function isFilled(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") {
    const v = value.trim();
    return v.length > 0 && !/^todo\b/i.test(v);
  }
  if (Array.isArray(value)) return value.some(isFilled);
  return true;
}

/** Narrowing variant for strings: `if (filled(m.outcome)) …m.outcome is string`. */
export function filled(value: string | null | undefined): value is string {
  return isFilled(value);
}

/** Keep only filled strings from a list. */
export function filledList(values: readonly string[] | null | undefined): string[] {
  return (values ?? []).filter(filled);
}
