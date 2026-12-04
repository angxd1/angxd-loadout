const KEY = "loadout:live:counted";
let memoryCounted = false;

/**
 * True the first time it's called in this tab session (sessionStorage, with an
 * in-memory fallback). The first heartbeat says so, and the server counts one
 * visit, deduped again on its side.
 */
export function takeFirstHeartbeat(): boolean {
  try {
    if (window.sessionStorage.getItem(KEY)) return false;
    window.sessionStorage.setItem(KEY, "1");
    return true;
  } catch {
    if (memoryCounted) return false;
    memoryCounted = true;
    return true;
  }
}

/** Put the flag back if the first heartbeat never reached the server. */
export function releaseFirstHeartbeat(): void {
  memoryCounted = false;
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
