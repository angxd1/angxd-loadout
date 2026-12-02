import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { EMBLEM } from "@/components/hud/emblemPaths";
import type { BriefingData } from "@/lib/campaign";
import { content, filled, filledList, splitStatus } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

const C = {
  bg0: "#07090B",
  line: "#2A333C",
  lineStrong: "#44505C",
  text0: "#E8EDF2",
  text1: "#A7B2BD",
  text2: "#7A8691",
  accent: "#F5A524",
  data: "#5CE1E6",
};

const font = (pkg: string, file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));

function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const top = pos[0] === "t";
  const left = pos[1] === "l";
  return (
    <div
      style={{
        position: "absolute",
        width: 24,
        height: 24,
        [top ? "top" : "bottom"]: 24,
        [left ? "left" : "right"]: 24,
        [top ? "borderTop" : "borderBottom"]: `2px solid ${C.lineStrong}`,
        [left ? "borderLeft" : "borderRight"]: `2px solid ${C.lineStrong}`,
      }}
    />
  );
}

async function loadFonts() {
  const [barlow, inter, mono] = await Promise.all([
    font("barlow-condensed", "barlow-condensed-latin-700-normal.woff"),
    font("inter", "inter-latin-500-normal.woff"),
    font("jetbrains-mono", "jetbrains-mono-latin-500-normal.woff"),
  ]);
  return [
    { name: "Barlow Condensed", data: barlow, weight: 700 as const, style: "normal" as const },
    { name: "Inter", data: inter, weight: 500 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}

/** Designed 1200×630 share card (brief §3.8). Every string comes from content.json. */
export async function renderOgImage() {
  const fonts = await loadFonts();
  const { operator } = content;
  const status = filled(operator.status) ? splitStatus(operator.status).headline : undefined;
  const headline = filled(operator.headline) ? operator.headline : operator.role;
  const proof = filledList(operator.proofBar);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          position: "relative",
          backgroundColor: C.bg0,
          backgroundImage: `radial-gradient(ellipse at 35% 45%, #121820 0%, ${C.bg0} 70%)`,
          color: C.text0,
          fontFamily: "Inter",
        }}
      >
        <Corner pos="tl" />
        <Corner pos="tr" />
        <Corner pos="bl" />
        <Corner pos="br" />

        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 2, color: C.text2 }}>
          <span>{`OPERATOR FILE // ${operator.callsign}`}</span>
          {filled(operator.location) ? <span>{operator.location.toUpperCase()}</span> : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
          <svg width="180" height="180" viewBox="0 0 64 64" fill="none">
            <path d={EMBLEM.frame} fill={C.bg0} stroke={C.lineStrong} strokeWidth="3" />
            <path d={EMBLEM.chevronUpper} stroke={C.accent} strokeWidth="4" />
            <path d={EMBLEM.chevronLower} stroke={C.accent} strokeWidth="4" />
            <path d={EMBLEM.monogramA} stroke={C.text0} strokeWidth="2.5" />
            <path d={EMBLEM.monogramS} stroke={C.text0} strokeWidth="2.5" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "Barlow Condensed", fontSize: 112, lineHeight: 1, letterSpacing: 4, textTransform: "uppercase" }}>
              {operator.name}
            </span>
            <span style={{ fontSize: 34, color: C.text1, marginTop: 12 }}>{headline}</span>
            {status ? (
              <div style={{ display: "flex", marginTop: 24 }}>
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    border: `2px solid ${C.accent}`,
                    background: "rgba(245,165,36,0.2)",
                    color: C.accent,
                    fontFamily: "JetBrains Mono",
                    fontSize: 24,
                    letterSpacing: 2,
                    padding: "8px 16px",
                    textTransform: "uppercase",
                  }}
                >
                  <span style={{ width: 12, height: 12, borderRadius: 6, background: C.accent }} />
                  {status}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ height: 1, background: C.line }} />
          {proof.length > 0 ? (
            <span style={{ fontFamily: "JetBrains Mono", fontSize: 18, color: C.data, letterSpacing: 0, textTransform: "uppercase" }}>
              {proof.join(" ▪ ")}
            </span>
          ) : null}
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 18, color: C.text2 }}>{siteUrl().host}</span>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}

/** Cut to ≤max chars at a word boundary. */
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function OgStamp({ children, color }: { children: string; color: string }) {
  return (
    <span
      style={{
        display: "flex",
        border: `3px solid ${color}`,
        color,
        fontFamily: "JetBrains Mono",
        fontSize: 22,
        letterSpacing: 3,
        padding: "6px 14px",
        transform: "rotate(-4deg)",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  );
}

/** Per-mission 1200×630 share card: status, name, one-liner, stack and (if any) the scope note. */
export async function renderMissionOgImage(data: BriefingData) {
  const fonts = await loadFonts();
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const complete = data.status === "COMPLETE";
  const statusColor = complete ? "#4ADE80" : C.data;
  const chips = data.stack.slice(0, 5);
  const rest = data.stack.length - chips.length;
  const { operator } = content;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          position: "relative",
          backgroundColor: C.bg0,
          backgroundImage: `radial-gradient(ellipse at 30% 40%, #121820 0%, ${C.bg0} 70%)`,
          color: C.text0,
          fontFamily: "Inter",
        }}
      >
        <Corner pos="tl" />
        <Corner pos="tr" />
        <Corner pos="bl" />
        <Corner pos="br" />
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 2, color: C.text2 }}>
          <span>{`OPERATOR FILE // ${operator.callsign}`}</span>
          <span>{`MISSION ${pad2(data.pos)} / ${pad2(data.total)}`}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", gap: 20, marginTop: 8, marginBottom: 16 }}>
            <OgStamp color={statusColor}>{complete ? "Mission complete" : data.status}</OgStamp>
            {data.placement ? <OgStamp color="#4ADE80">{data.placement}</OgStamp> : null}
          </div>
          <span style={{ fontFamily: "Barlow Condensed", fontSize: 104, lineHeight: 1, letterSpacing: 6, textTransform: "uppercase" }}>{data.short}</span>
          {data.subtitle ? (
            <span style={{ fontFamily: "Barlow Condensed", fontSize: 36, color: C.text1, letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>
              {data.subtitle}
            </span>
          ) : null}
          <span style={{ fontSize: 26, color: C.text1, marginTop: 16, maxWidth: 1000, lineHeight: 1.35 }}>{clip(data.oneLiner, 130)}</span>
          {chips.length > 0 ? (
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              {chips.map((c) => (
                <span key={c} style={{ display: "flex", border: `1px solid ${C.line}`, background: "#161C22", color: C.text1, fontFamily: "JetBrains Mono", fontSize: 18, padding: "6px 12px" }}>
                  {c}
                </span>
              ))}
              {rest > 0 ? <span style={{ display: "flex", color: C.text2, fontFamily: "JetBrains Mono", fontSize: 18, padding: "6px 4px" }}>{`+${rest}`}</span> : null}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ height: 1, background: C.line }} />
          {data.note ? <span style={{ fontFamily: "JetBrains Mono", fontSize: 18, color: C.text2 }}>{`NOTE // ${data.note}`}</span> : null}
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "JetBrains Mono", fontSize: 18, color: C.text2 }}>
            <span style={{ textTransform: "uppercase" }}>{`${operator.name} — ${operator.role}`}</span>
            <span>{siteUrl().host}</span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
