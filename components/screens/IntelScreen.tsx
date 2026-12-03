import { BackKey } from "@/components/hud/BackKey";
import { DocGlyph } from "@/components/hud/DocGlyph";
import { Frame } from "@/components/hud/Frame";
import { Readout, type ReadoutRow } from "@/components/hud/Readout";
import { ScreenHeader } from "@/components/hud/ScreenHeader";
import type { IntelData } from "@/lib/intel.server";
import { IntelKeys } from "./IntelKeys";

const solid =
  "flex h-12 w-full items-center justify-center gap-2 bg-accent px-4 font-mono text-[13px] font-medium tracking-[0.08em] text-bg-0 uppercase transition-colors duration-[120ms] hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const ghost =
  "flex h-12 w-full items-center justify-center gap-2 border border-line-strong px-4 font-mono text-[13px] font-medium tracking-[0.08em] text-text-0 uppercase transition-colors duration-[120ms] hover:bg-bg-2 focus-visible:border-accent";

function Buttons({ href, file, primary }: { href: string; file: string; primary: "download" | "open" }) {
  const download = (
    <a href={href} download={file} data-intel-download={primary === "download" ? "" : undefined} className={primary === "download" ? solid : ghost}>
      <span aria-hidden="true">↓</span> Download PDF
    </a>
  );
  const open = (
    <a href={href} target="_blank" rel="noopener" className={primary === "open" ? solid : ghost}>
      {primary === "open" ? "Open PDF" : "Open in new tab"} <span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
  return (
    <div className="space-y-2">
      {primary === "download" ? download : open}
      {primary === "download" ? open : download}
    </div>
  );
}

/**
 * INTEL (M4 brief §3.5): the resume. Desktop embeds the PDF in an <object>
 * (with a real fallback inside, never a blank frame); phone gets a document
 * card with OPEN PDF above the fold, since inline PDFs are poor on mobile.
 */
export function IntelScreen({ data }: { data: IntelData }) {
  const { href, file, size, updated, name } = data;
  if (!href || !file) {
    return (
      <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
        <BackKey />
        <ScreenHeader title="Intel" plain="Resume" owner={name} />
        <p className="mt-8 font-mono text-xs tracking-[0.08em] text-text-1 uppercase">
          No document on file.{" "}
          <a href="/recruiter" className="text-text-0 underline-offset-4 hover:underline">
            Recruiter mode ›
          </a>
        </p>
      </main>
    );
  }

  const rows: ReadoutRow[] = [
    { key: "File", value: file },
    ...(size ? [{ key: "Size", value: size, tone: "data" as const }] : []),
    ...(updated ? [{ key: "Updated", value: updated }] : []),
  ];

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <IntelKeys href={href} />
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <ScreenHeader title="Intel" plain="Resume" owner={name} intro={`${name}'s resume as a PDF.`} />

          {/* Phone: document card, no embed */}
          <div className="brief-in hud-grid mt-6 border border-line bg-bg-0 p-4 md:hidden" style={{ ["--d" as string]: "60ms" }}>
            <div className="flex items-center gap-4">
              <DocGlyph className="h-[120px] w-auto" />
              <Readout rows={rows} className="min-w-0 flex-1" />
            </div>
            <div className="mt-4">
              <Buttons href={href} file={file} primary="open" />
            </div>
          </div>

          <div className="brief-in mt-6 hidden md:block" style={{ ["--d" as string]: "60ms" }}>
            <Readout rows={rows} />
            <div className="mt-6">
              <Buttons href={href} file={file} primary="download" />
            </div>
          </div>

          <p className="mt-6 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
            Prefer one page?{" "}
            <a href="/recruiter" className="text-text-1 underline-offset-4 hover:text-text-0 hover:underline">
              Recruiter mode ›
            </a>
          </p>
        </div>

        <div className="fade-in hidden md:col-span-8 md:block">
          <Frame label={`Doc // ${file}`} labelRight={size} innerClassName="!p-2 sm:!p-3" className="h-[max(560px,calc(100dvh-64px-72px-120px))]">
            <object
              data={`${href}#view=FitH`}
              type="application/pdf"
              aria-label={`Resume of ${name}, PDF`}
              tabIndex={0}
              className="block h-full w-full bg-bg-0 focus-visible:outline-1 focus-visible:outline-accent"
            >
              <div className="hud-grid flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                <DocGlyph className="h-[120px] w-auto" />
                <p className="text-[15px] text-text-1">This browser can’t show PDFs inline.</p>
                <div className="w-64">
                  <Buttons href={href} file={file} primary="open" />
                </div>
              </div>
            </object>
          </Frame>
        </div>
      </div>
    </main>
  );
}

