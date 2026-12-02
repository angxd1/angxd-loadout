import { Frame } from "@/components/hud/Frame";

/** One-line proof bar from operator.proofBar. Wraps to one item per line on phones. */
export function ProofBar({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Frame label="// Proof" innerClassName="!py-4">
      <ul className="flex flex-col gap-2 font-mono text-[13px] font-medium tracking-[0.04em] text-data uppercase md:flex-row md:flex-wrap md:items-center md:gap-x-3">
        {items.map((item, i) => (
          <li key={item} className="flex items-center gap-3">
            {i > 0 ? (
              <span aria-hidden="true" className="hidden text-line-strong md:inline">
                ▪
              </span>
            ) : null}
            {item}
          </li>
        ))}
      </ul>
    </Frame>
  );
}
