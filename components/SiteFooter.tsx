import { Disclaimer } from "@/components/hud/Disclaimer";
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
        <Disclaimer />
      </div>
    </footer>
  );
}
