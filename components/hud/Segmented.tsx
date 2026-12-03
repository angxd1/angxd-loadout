"use client";

type Option<T extends string> = { value: T; label: string };

type SegmentedProps<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  /** -1 when a parent row owns keyboard focus (←→ change the value there). */
  tabIndex?: number;
  className?: string;
};

/** ON|OFF-style segmented control; the selected segment is amber on amber-dim. */
export function Segmented<T extends string>({ label, options, value, onChange, disabled = false, tabIndex, className = "" }: SegmentedProps<T>) {
  return (
    <span role="group" aria-label={label} className={`flex ${className}`}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            tabIndex={tabIndex}
            onClick={(e) => {
              e.stopPropagation();
              if (!on) onChange(o.value);
            }}
            className={`h-10 min-w-[72px] border px-3 font-mono text-xs tracking-[0.08em] uppercase transition-colors duration-[120ms] disabled:cursor-not-allowed disabled:opacity-50 ${
              i > 0 ? "-ml-px" : ""
            } ${on ? "relative border-accent bg-accent-dim text-accent" : "border-line text-text-1 hover:bg-bg-2"}`}
          >
            {o.label}
          </button>
        );
      })}
    </span>
  );
}
