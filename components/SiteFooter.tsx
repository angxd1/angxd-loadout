import { Emblem } from "@/components/hud/Emblem";
import { content, filled } from "@/lib/content";

/** Layout-level footer with the IP disclaimer (DESIGN.md §10), on every route. */
export function SiteFooter() {
  const { operator } = content;
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-3 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
        <p className="text-[13px] text-text-2">
          © {new Date().getFullYear()} {operator.name}
          {filled(operator.location) ? ` · ${operator.location}` : ""}
        </p>
        <p className="flex items-center gap-2 font-mono text-[11px] leading-snug tracking-[0.04em] text-text-2">
          <Emblem variant="mark" size={16} />
          Original design inspired by early-2010s shooter menus. Not affiliated with any game publisher.
        </p>
      </div>
    </footer>
  );
}
