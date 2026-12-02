import type { ReactNode } from "react";

/** Stack / skill chip. */
export function Chip({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return (
    <span
      className={`inline-flex items-center border border-line bg-bg-2 px-2 py-1 font-mono text-xs leading-4 ${
        muted ? "text-text-2" : "text-text-1"
      }`}
    >
      {children}
    </span>
  );
}

/** A wrapping list of chips; optionally caps the count and shows `+N`. */
export function ChipList({ items, max, label }: { items: string[]; max?: number; label: string }) {
  if (items.length === 0) return null;
  const shown = max && items.length > max ? items.slice(0, max) : items;
  const rest = items.length - shown.length;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {shown.map((item) => (
        <li key={item}>
          <Chip>{item}</Chip>
        </li>
      ))}
      {rest > 0 ? (
        <li>
          <Chip muted>
            <span aria-hidden="true">+{rest}</span>
            <span className="sr-only">and {rest} more: {items.slice(shown.length).join(", ")}</span>
          </Chip>
        </li>
      ) : null}
    </ul>
  );
}
