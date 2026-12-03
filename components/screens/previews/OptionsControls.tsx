"use client";

import { useRouter } from "next/navigation";
import { Segmented } from "@/components/hud/Segmented";
import { useScreenTransition } from "@/components/hud/ScreenTransition";
import { useSound } from "@/lib/audio/AudioProvider";
import { STORAGE_KEYS, safeRemove } from "@/lib/storage";
import { requestBootReplay } from "../BootOverlay";

/** Live settings inside the OPTIONS preview: sound on/off and replay boot. */
export function OptionsControls() {
  const { supported, enabled, setEnabled, play } = useSound();
  const router = useRouter();
  const transition = useScreenTransition();

  return (
    <div className="hud-grid flex h-full flex-col justify-center divide-y divide-line border border-line bg-bg-0 px-4 sm:px-6" data-options-controls>
      {supported ? (
        <div className="flex min-h-12 items-center justify-between gap-4 py-2">
          <span className="font-mono text-xs tracking-[0.08em] text-text-1 uppercase">Sound</span>
          <Segmented
            label="Sound"
            options={[
              { value: "on", label: "On" },
              { value: "off", label: "Off" },
            ]}
            value={enabled ? "on" : "off"}
            onChange={(v) => setEnabled(v === "on")}
          />
        </div>
      ) : null}
      <div className="flex min-h-12 items-center justify-between gap-4 py-2">
        <span className="font-mono text-xs tracking-[0.08em] text-text-1 uppercase">Boot sequence</span>
        <button
          type="button"
          onClick={() => {
            play("confirm");
            safeRemove(STORAGE_KEYS.booted);
            requestBootReplay();
            transition(() => router.push("/"));
          }}
          className="h-10 border border-line-strong px-4 font-mono text-xs tracking-[0.08em] text-text-0 uppercase transition-colors duration-[120ms] hover:bg-bg-2"
        >
          Replay boot ›
        </button>
      </div>
    </div>
  );
}
