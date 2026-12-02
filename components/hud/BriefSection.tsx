import type { ReactNode } from "react";

/** Briefing section with a decoder heading: `// OBJECTIVE ········ THE PROBLEM`. */
export function BriefSection({ flavour, plain, id, children }: { flavour: string; plain: string; id: string; children: ReactNode }) {
  const headingId = `${id}-heading`;
  return (
    <section aria-labelledby={headingId} id={id} className="scroll-mt-[88px]">
      <h2 id={headingId} className="flex items-baseline gap-3 font-mono text-xs font-medium tracking-[0.08em] uppercase">
        <span className="text-text-1">
          <span aria-hidden="true">{"// "}</span>
          {flavour}
          <span className="sr-only">: </span>
        </span>
        <span aria-hidden="true" className="mb-[3px] h-px min-w-4 flex-1 self-baseline border-b border-dotted border-line-strong" />
        <span className="text-[11px] text-text-2">{plain}</span>
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
