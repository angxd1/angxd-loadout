/** Static rubber-stamp status, e.g. `2ND / 60`. Rotated −4°. */
export function Stamp({ children, label }: { children: string; label?: string }) {
  return (
    <span
      aria-label={label}
      className="inline-block -rotate-[4deg] border-2 border-ok px-2 py-1 font-mono text-xs font-medium tracking-[0.08em] text-ok uppercase"
    >
      {children}
    </span>
  );
}
