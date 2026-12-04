import type { ZodType } from "zod";
import { ErrorBodySchema, type ErrorBody } from "./schemas";

/**
 * Base URL of the live API (NEXT_PUBLIC_API_URL, inlined at build time).
 * Undefined when unset or malformed, or not https outside localhost: then
 * every widget renders its offline state and no request is ever made.
 */
export function apiBase(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return undefined;
    return url.toString().replace(/\/+$/, "");
  } catch {
    return undefined;
  }
}

export const liveEnabled = () => apiBase() !== undefined;

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status?: number; error?: ErrorBody; retryAfter?: number };

type Init = { method?: "GET" | "POST"; body?: unknown; timeoutMs?: number };

/**
 * fetch + timeout + zod. Never throws: network errors, timeouts, non-2xx and
 * unexpected shapes all come back as { ok: false }.
 */
export async function fetchJson<T>(path: string, init: Init, schema: ZodType<T>): Promise<ApiResult<T>> {
  const base = apiBase();
  if (!base) return { ok: false };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), init.timeoutMs ?? 5000);
  try {
    const res = await fetch(`${base}${path}`, {
      method: init.method ?? "GET",
      headers: init.body !== undefined ? { "content-type": "application/json" } : undefined,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: ctrl.signal,
      cache: "no-store",
      credentials: "omit",
    });
    const json: unknown = await res.json().catch(() => undefined);
    if (res.ok) {
      const parsed = schema.safeParse(json);
      return parsed.success ? { ok: true, data: parsed.data } : { ok: false, status: res.status };
    }
    const err = ErrorBodySchema.safeParse(json);
    const header = Number.parseInt(res.headers.get("retry-after") ?? "", 10);
    const retryAfter = Number.isFinite(header) && header > 0 ? header : err.success ? err.data.retryAfter : undefined;
    return { ok: false, status: res.status, error: err.success ? err.data : undefined, retryAfter };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}
