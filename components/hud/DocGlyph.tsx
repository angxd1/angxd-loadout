const LINES = [100, 86, 92, 60, 100, 74, 40];

/** Original chamfered document glyph with ruled lines and a PDF tag. */
export function DocGlyph({ className = "h-[120px] w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 156" width="120" height="156" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 2 H118 V144 L106 154 H2 V12 Z" fill="var(--bg-1)" stroke="var(--line-strong)" strokeWidth="2" />
      <rect x="14" y="16" width="92" height="20" fill="var(--line)" />
      {LINES.map((w, i) => (
        <rect key={i} x="14" y={48 + i * 12} width={(92 * w) / 100} height="1.5" fill="var(--line)" />
      ))}
      <text x="104" y="144" textAnchor="end" fontFamily="var(--font-jetbrains), monospace" fontSize="11" fill="var(--text-2)">
        PDF
      </text>
    </svg>
  );
}
