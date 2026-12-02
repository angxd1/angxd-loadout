import type { ReactNode } from "react";

type LabelProps = {
  children: ReactNode;
  tone?: "dim" | "muted" | "accent" | "data";
  className?: string;
};

const tones = {
  dim: "text-text-2",
  muted: "text-text-1",
  accent: "text-accent",
  data: "text-data",
} as const;

/** Mono micro-label: `// OBJECTIVE`, `[ STATUS ]`, `SEC-04`. */
export function Label({ children, tone = "dim", className = "" }: LabelProps) {
  return (
    <span className={`font-mono text-xs font-medium tracking-[0.08em] uppercase ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
