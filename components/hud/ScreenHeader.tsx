import type { ReactNode } from "react";
import { Label } from "./Label";

type ScreenHeaderProps = {
  /** Flavour title: "Squads". */
  title: string;
  /** Plain-English decoder: "Experience". */
  plain: string;
  /** Who the screen belongs to, read by screen readers after the title. */
  owner: string;
  /** One readable line built from content. */
  intro?: ReactNode;
  className?: string;
};

/** Screen opener (M4 brief §2.5): `// LABEL`, h1 + decoder, intro line. */
export function ScreenHeader({ title, plain, owner, intro, className = "" }: ScreenHeaderProps) {
  return (
    <header className={`brief-in ${className}`}>
      <Label>
        {"// "}
        {title}
      </Label>
      <h1 className="mt-2 flex flex-wrap items-baseline gap-x-3">
        <span className="font-display text-4xl leading-none font-bold tracking-[0.06em] text-text-0 uppercase md:text-5xl">{title}</span>
        <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
          {"// "}
          {plain}
          <span className="sr-only"> — {owner}</span>
        </span>
      </h1>
      {intro ? <p className="mt-2 max-w-[520px] text-[15px] leading-relaxed text-text-1 lg:text-[17px]">{intro}</p> : null}
    </header>
  );
}
