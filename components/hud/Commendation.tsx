/**
 * Large original commendations for BARRACKS (M4 brief §3.3). Geometry is drawn
 * from the emblem's own content numbers ("2nd / 60 teams" → 60 ticks, 2nd lit),
 * so the art never states a fact the content doesn't. viewBox 0 0 96 96.
 */

type CommendationProps = { id: string; title: string; subtitle?: string; size?: number; className?: string };

const OUTER = {
  diamond: "M48 4 L88 44 V52 L48 92 L8 52 V44 Z",
  plate: "M14 22 H82 L90 48 L82 74 H14 L6 48 Z",
  hex: "M48 4 L86 26 V70 L48 92 L10 70 V26 Z",
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const f = (n: number) => Math.round(n * 100) / 100;

/** "2nd / 60 teams" → { place: 2, of: 60 }. */
function parsePlacement(text?: string): { place: number; of: number } | undefined {
  const m = text ? /(\d+)(?:st|nd|rd|th)?\s*\/\s*(\d+)/i.exec(text) : null;
  if (!m) return undefined;
  const place = Number(m[1]);
  const of = Number(m[2]);
  return place >= 1 && of >= place && of <= 200 ? { place, of } : undefined;
}

function Frame({ d }: { d: string }) {
  return (
    <>
      <path d={d} fill="var(--bg-0)" stroke="var(--line-strong)" strokeWidth={2} pathLength={1} className="com-draw" />
      <path d={d} fill="none" stroke="var(--line)" strokeWidth={1} transform="translate(48 48) scale(0.84) translate(-48 -48)" />
    </>
  );
}

/** Sixty-count dial: N radial ticks, tick #P lit, a 3-step podium with step P filled. */
function Dial({ subtitle }: { subtitle?: string }) {
  const parsed = parsePlacement(subtitle);
  const n = parsed?.of ?? 24;
  const lit = parsed?.place;
  const ticks = Array.from({ length: n }, (_, i) => {
    const a = rad(-90 + (i * 360) / n);
    const on = lit !== undefined && i === lit - 1;
    const len = on ? 9 : i % 5 === 0 ? 7 : 4;
    const r1 = 25;
    const r0 = r1 - len;
    return { i, on, x1: f(48 + r0 * Math.cos(a)), y1: f(48 + r0 * Math.sin(a)), x2: f(48 + r1 * Math.cos(a)), y2: f(48 + r1 * Math.sin(a)) };
  });
  // Steps left→right: 2nd, 1st, 3rd.
  const steps = [
    { place: 2, x: 35, h: 14 },
    { place: 1, x: 44, h: 20 },
    { place: 3, x: 53, h: 10 },
  ];
  return (
    <>
      <Frame d={OUTER.diamond} />
      {ticks.map((t) =>
        t.on ? null : <line key={t.i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="var(--line-strong)" strokeWidth={1.5} />,
      )}
      {steps.map((s) =>
        s.place === lit ? (
          <rect key={s.place} x={s.x} y={60 - s.h} width={8} height={s.h} fill="var(--data)" className="com-lit" />
        ) : (
          <rect key={s.place} x={s.x + 0.5} y={60 - s.h + 0.5} width={7} height={s.h - 1} fill="none" stroke="var(--line-strong)" strokeWidth={1} />
        ),
      )}
      <path d="M32 60 H64" stroke="var(--text-0)" strokeWidth={1.5} className="com-mark" />
      {ticks
        .filter((t) => t.on)
        .map((t) => (
          <line key={t.i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="var(--data)" strokeWidth={2.5} className="com-lit" />
        ))}
    </>
  );
}

/** Command stack: three chamfered bars, the top one lit, under a caret. */
function Stack() {
  const bars = [
    { w: 44, y: 36, on: true },
    { w: 36, y: 46, on: false },
    { w: 28, y: 56, on: false },
  ];
  return (
    <>
      <Frame d={OUTER.plate} />
      <path d="M40 30 L48 24 L56 30" fill="none" stroke="var(--text-0)" strokeWidth={2} strokeLinecap="square" className="com-mark" />
      {bars.map((b) => {
        const x = 48 - b.w / 2;
        const d = `M${x + 2} ${b.y} H${x + b.w} V${b.y + 4} L${x + b.w - 2} ${b.y + 6} H${x} V${b.y + 2} Z`;
        return b.on ? (
          <path key={b.y} d={d} fill="var(--data)" className="com-lit" />
        ) : (
          <path key={b.y} d={d} fill="none" stroke="var(--line-strong)" strokeWidth={1} />
        );
      })}
    </>
  );
}

/** Return loop: a 300° arc in N segments ending in an arrowhead, around an abstract pole. */
function Loop({ subtitle }: { subtitle?: string }) {
  const m = subtitle ? /(\d+)\+?/.exec(subtitle) : null;
  const n = m ? Math.min(60, Math.max(1, Number(m[1]))) : 0;
  const r = 26;
  const start = -60;
  const sweep = 300;
  const point = (deg: number) => [f(48 + r * Math.cos(rad(deg))), f(48 + r * Math.sin(rad(deg)))] as const;
  const arc = (a0: number, a1: number) => {
    const [x0, y0] = point(a0);
    const [x1, y1] = point(a1);
    return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const segs = n > 0 ? Array.from({ length: n }, (_, i) => arc(start + (i * sweep) / n + 1, start + ((i + 1) * sweep) / n - 1)) : [arc(start, start + sweep)];
  // Arrowhead at the end of the sweep, pointing clockwise.
  const end = start + sweep;
  const [tx, ty] = point(end);
  const tan = [-Math.sin(rad(end)), Math.cos(rad(end))] as const;
  const nor = [Math.cos(rad(end)), Math.sin(rad(end))] as const;
  const arm = (side: 1 | -1) => `${f(tx - tan[0] * 6 + nor[0] * 4 * side)} ${f(ty - tan[1] * 6 + nor[1] * 4 * side)}`;
  return (
    <>
      <Frame d={OUTER.hex} />
      {segs.map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--data)" strokeWidth={3} className="com-lit" />
      ))}
      <path d={`M${arm(1)} L${tx} ${ty} L${arm(-1)}`} fill="none" stroke="var(--data)" strokeWidth={2} className="com-lit" />
      <rect x={45} y={37} width={6} height={22} fill="none" stroke="var(--text-0)" strokeWidth={1.5} className="com-mark" />
      <path d="M45 44 L51 40 M45 50 L51 46 M45 56 L51 52" stroke="var(--line-strong)" strokeWidth={1.5} />
    </>
  );
}

function Fallback() {
  return (
    <>
      <Frame d={OUTER.hex} />
      <path d="M48 32 V64" stroke="var(--text-0)" strokeWidth={4} className="com-mark" />
    </>
  );
}

export function Commendation({ id, title, subtitle, size = 96, className = "" }: CommendationProps) {
  const art = id === "conhacks-2026" ? <Dial subtitle={subtitle} /> : id === "aws-sbg-president" ? <Stack /> : id === "barber-30" ? <Loop subtitle={subtitle} /> : <Fallback />;
  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      role="img"
      aria-label={subtitle ? `${title} — ${subtitle}` : title}
      fill="none"
      strokeLinejoin="miter"
      className={`commendation shrink-0 ${className}`}
    >
      {art}
    </svg>
  );
}
