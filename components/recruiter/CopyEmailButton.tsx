"use client";

import { useEffect, useState } from "react";

/** Icon button that copies the email and shows a mono HUD toast for 2s. */
export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Clipboard can be blocked (permissions / insecure context); the mailto link still works.
      setCopied(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy email address"
        className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-line font-mono text-text-1 transition-colors duration-[120ms] ease-out hover:bg-bg-2 hover:text-text-0"
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="5" y="5" width="8" height="8" />
          <path d="M3 10V3h7" />
        </svg>
      </button>
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {copied ? (
          <span className="border-l-2 border-accent bg-bg-2 px-4 py-2 font-mono text-xs tracking-[0.08em] text-text-0 uppercase shadow-lg">
            Copied // <span className="normal-case">{email}</span>
          </span>
        ) : null}
      </div>
    </>
  );
}
