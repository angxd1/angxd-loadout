/** Inline keyboard key, e.g. [ENTER]. Decorative when a text label sits next to it. */
export function KeyCap({ children, decorative = true }: { children: string; decorative?: boolean }) {
  return (
    <kbd
      aria-hidden={decorative ? true : undefined}
      className="inline-flex h-5 min-w-5 items-center justify-center border border-b-2 border-line-strong px-1 font-mono text-[11px] leading-none font-medium text-text-1 not-italic"
    >
      {children}
    </kbd>
  );
}
