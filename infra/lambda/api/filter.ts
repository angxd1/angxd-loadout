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

const squash = (w: string) => w.replace(/(.)\1+/g, "$1");
const SQUASHED_SUBSTRINGS = SUBSTRINGS.map(squash);
/** Real words that contain a squashed slur stem (e.g. the country names). Never blocked. */
const ALLOW = new Set(["niger", "nigeria", "nigerian", "nigerians", "nigerien", "nigeriens"]);

function profaneIn(norm: string): boolean {
  const words = norm.split(/[^a-z]+/).filter(Boolean);
  if (words.some((w) => WORDS.has(w) || WORDS.has(squash(w)))) return true;
  // Slur stems inside a single word ("fuuuckers"), checked per word so they
  // never match across word boundaries ("mini game", "Sunni gang").
  const inWord = (w: string) =>
    !ALLOW.has(w) && (SUBSTRINGS.some((s) => w.includes(s)) || SQUASHED_SUBSTRINGS.some((s) => squash(w).includes(s)));
  if (words.some(inWord)) return true;
  // Single letters spelled out with separators ("s h i t") → join each run.
  const spaced = norm.match(/\b(?:[a-z][^a-z]{1,2}){2,}[a-z]\b/g) ?? [];
  return spaced.some((run) => WORDS.has(run.replace(/[^a-z]/g, "")));
}

/**
 * True when the text contains a blocked word. Whole words are checked as typed
 * and with stretched letters collapsed; a short list of slur stems is also
 * checked inside each word; spelled-out letters ("s h i t") are joined.
 */
export function isProfane(text: string): boolean {
  // Also check with invisible format characters removed: "f\u200duck" must not slip through.
  return [text, stripInvisible(text)].some((t) => {
    const b = base(t);
    return profaneIn(b) || profaneIn(unleet(b));
  });
}

/** Remove format characters (ZWJ, ZWNJ, …) and variation selectors entirely. */
function stripInvisible(text: string): string {
  return text.replace(/[\p{Cf}\ufe00-\ufe0f]/gu, "");
}

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|io|ru|xyz|top|info|biz|link|click|app|dev|co|me|gg|ly)\b)/i;

/** Lobby is for words, not links: anything URL-shaped is refused (stops spam). */
export function hasLink(text: string): boolean {
  return LINK.test(text) || LINK.test(stripInvisible(text));
}

const PICTO = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\ufe0f]/u;
const NON_LATIN_LETTER = /(?![a-zA-Z])[\p{L}\p{M}]/u;

/**
 * Remove control/invisible characters and collapse whitespace. A zero-width
 * joiner survives only between emoji (👩‍💻); a zero-width non-joiner only
 * between two non-Latin letters (Persian, Indic). Anywhere else they are
 * removed, so they can't hide a word from the filters.
 */
export function clean(text: string): string {
  const chars = [...text.normalize("NFC")];
  const kept = chars.map((c, i) => {
    const prev = chars[i - 1] ?? "";
    const next = chars[i + 1] ?? "";
    if (c === "\u200d") return PICTO.test(prev) && PICTO.test(next) ? c : "";
    if (c === "\u200c") return NON_LATIN_LETTER.test(prev) && NON_LATIN_LETTER.test(next) ? c : "";
    if (c === "\ufe0f") return c;
    return /[\p{Cc}\p{Cf}\u2028\u2029]/u.test(c) ? " " : c;
  });
  return kept.join("").replace(/\s+/g, " ").trim();
}
