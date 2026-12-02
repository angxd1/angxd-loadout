import { ImageResponse } from "next/og";
import { EMBLEM } from "@/components/hud/emblemPaths";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** 180px home-screen icon: the emblem mark on the page background. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#07090B" }}>
        <svg width="148" height="148" viewBox="0 0 64 64" fill="none">
          <path d={EMBLEM.frame} fill="#07090B" stroke="#44505C" strokeWidth="5" />
          <path d={EMBLEM.markChevronUpper} stroke="#F5A524" strokeWidth="6" />
          <path d={EMBLEM.markChevronLower} stroke="#F5A524" strokeWidth="6" />
        </svg>
      </div>
    ),
    size,
  );
}
