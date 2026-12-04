import { BLOCK_SUBSTRINGS, BLOCK_WORDS } from "./blocklist.js";

const rot13 = (s: string) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
const WORDS = new Set(BLOCK_WORDS.map(rot13));
const SUBSTRINGS = BLOCK_SUBSTRINGS.map(rot13);

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i", "|": "i", "+": "t" };

/** Lowercase and strip accents. */
function base(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Undo leetspeak, but only for symbols inside a word ("sh1t", "$hit"), not trailing punctuation ("hi!"). */
function unleet(text: string): string {
  return text.replace(/[013457@$!|+]/g, (c, i: number) => {
    const prev = text[i - 1] ?? " ";
    const next = text[i + 1] ?? " ";
    return /[a-z0-9@$!|+]/.test(prev) || /[a-z]/.test(next) ? (LEET[c] ?? c) : c;
  });
}

function profaneIn(norm: string): boolean {
  const words = norm.split(/[^a-z]+/).filter(Boolean);
  if (words.some((w) => WORDS.has(w) || WORDS.has(w.replace(/(.)\1+/g, "$1")))) return true;
  // Letters only, repeated letters collapsed: catches "f u c k", "fuuuck", "f.u.c.k".
  const squashed = norm.replace(/[^a-z]/g, "").replace(/(.)\1+/g, "$1");
  if (SUBSTRINGS.some((s) => squashed.includes(s.replace(/(.)\1+/g, "$1")))) return true;
  // Single letters spelled out with separators ("s h i t") → join each run.
  const spaced = norm.match(/\b(?:[a-z][^a-z]{1,2}){2,}[a-z]\b/g) ?? [];
  return spaced.some((run) => WORDS.has(run.replace(/[^a-z]/g, "")));
}

/**
 * True when the text contains a blocked word. Whole words are checked as typed
 * ("s.h.i.t" and "sh it" included via the squashed pass); the short list of
 * slurs is also checked as substrings of the squashed text.
 */
export function isProfane(text: string): boolean {
  const b = base(text);
  return profaneIn(b) || profaneIn(unleet(b));
}

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|io|ru|xyz|top|info|biz|link|click|app|dev|co|me|gg|ly)\b)/i;

/** Lobby is for words, not links: anything URL-shaped is refused (stops spam). */
export function hasLink(text: string): boolean {
  return LINK.test(text);
}

/** Remove control/invisible characters and collapse whitespace. */
export function clean(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
