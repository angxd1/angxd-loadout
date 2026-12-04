/**
 * Original controller button glyphs (M6 brief §3.1.4). Positional only: a
 * face button lights one corner of a four-square diamond, the D-pad lights
 * the arms of a plus. Never letters, colours or any brand's button shapes.
 * Rendered in the same 20px cap chrome as <KeyCap> so hints never reflow.
 */
export type PadButton = "south" | "east" | "west" | "north" | "dpad-v" | "dpad-h" | "shoulder-l" | "shoulder-r" | "start";

const LIT = "var(--text-0)";
const UNLIT = "var(--line-strong)";

/** 3.5px square with its top-left corner chamfered by 1px. */
function Cell({ x, y, s = 3.5, lit }: { x: number; y: number; s?: number; lit: boolean }) {
  const d = `M${x + 1} ${y}H${x + s}V${y + s}H${x}V${y + 1}Z`;
  return lit ? <path d={d} fill={LIT} /> : <path d={d} fill="none" stroke={UNLIT} strokeWidth="1" />;
}

function Diamond({ lit }: { lit: "south" | "east" | "west" | "north" }) {
  return (
    <>
      <Cell x={4.25} y={0.5} lit={lit === "north"} />
      <Cell x={0.5} y={4.25} lit={lit === "west"} />
      <Cell x={8} y={4.25} lit={lit === "east"} />
      <Cell x={4.25} y={8} lit={lit === "south"} />
    </>
  );
}

function Plus({ axis }: { axis: "v" | "h" }) {
  const cells: { x: number; y: number; lit: boolean }[] = [
    { x: 4.5, y: 1.5, lit: axis === "v" },
    { x: 4.5, y: 7.5, lit: axis === "v" },
    { x: 1.5, y: 4.5, lit: axis === "h" },
    { x: 7.5, y: 4.5, lit: axis === "h" },
    { x: 4.5, y: 4.5, lit: false },
  ];
  return (
    <>
      {cells.map((c) =>
        c.lit ? (
          <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="3" height="3" fill={LIT} />
        ) : (
          <rect key={`${c.x}-${c.y}`} x={c.x + 0.5} y={c.y + 0.5} width="2" height="2" fill="none" stroke={UNLIT} strokeWidth="1" />
        ),
      )}
    </>
  );
}

function Shoulder({ side }: { side: "l" | "r" }) {
  const d = side === "l" ? "M3 3H12V9H0V6Z" : "M0 3H9L12 6V9H0Z";
  return <path d={d} fill={LIT} />;
}

function Start() {
  return (
    <>
      {[3, 6, 9].map((y) => (
        <rect key={y} x="2" y={y - 0.5} width="8" height="1" fill={LIT} />
      ))}
    </>
  );
}

function Shape({ button }: { button: PadButton }) {
  switch (button) {
    case "south":
    case "east":
    case "west":
    case "north":
      return <Diamond lit={button} />;
    case "dpad-v":
      return <Plus axis="v" />;
    case "dpad-h":
      return <Plus axis="h" />;
    case "shoulder-l":
      return <Shoulder side="l" />;
    case "shoulder-r":
      return <Shoulder side="r" />;
    case "start":
      return <Start />;
  }
}

export function PadGlyph({ button }: { button: PadButton }) {
  return (
    <span
      aria-hidden="true"
      data-pad-glyph={button}
      className="inline-flex h-5 min-w-5 items-center justify-center border border-b-2 border-line-strong px-1"
    >
      <svg viewBox="0 0 12 12" width="12" height="12" className="block">
        <Shape button={button} />
      </svg>
    </span>
  );
}

/** Keyboard key → pad glyph(s) for hints. Two arrow caps collapse into one D-pad. */
export function padFor(keys: readonly string[]): PadButton[] {
  const out: PadButton[] = [];
  for (const k of keys) {
    const b =
      k === "↑" || k === "↓"
        ? "dpad-v"
        : k === "←" || k === "→"
          ? "dpad-h"
          : k === "Enter"
            ? "south"
            : k === "Esc"
              ? "east"
              : k === "C" || k === "D"
                ? "west"
                : k === "Tab"
                  ? null
                  : undefined;
    if (b === null) out.push("shoulder-l", "shoulder-r");
    else if (b && !out.includes(b)) out.push(b);
  }
  return out;
}
