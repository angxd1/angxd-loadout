"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useSyncExternalStore, type MouseEvent } from "react";
import { InputCaps } from "@/components/hud/InputCap";
import { MenuItem } from "@/components/hud/MenuItem";
import { isUnlocked, play } from "@/lib/audio/engine";
import { setInputMode } from "@/lib/input/inputMode";
import { useMenuNav } from "@/lib/input/useMenuNav";
import { isTextField } from "@/lib/input/useScreenNav";
import { STORAGE_KEYS, safeGet } from "@/lib/storage";

type Item = { id: string; label: string; plain: string; href: string };

const MENU: Item = { id: "menu", label: "Return to main menu", plain: "Menu", href: "/menu" };
const MISSIONS: Item = { id: "missions", label: "All missions", plain: "Projects", href: "/campaign" };
const RECRUITER: Item = { id: "recruiter", label: "Recruiter mode", plain: "One-page", href: "/recruiter" };

const noop = () => () => {};
/** False on the server and during hydration, so client-only rows never mismatch. */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/** The 404 is a campaign miss (e.g. a mistyped mission slug). */
export function useCampaignMiss(): boolean {
  const pathname = usePathname();
  const hydrated = useHydrated();
  return hydrated && pathname.startsWith("/campaign/");
}

/**
 * MISSION FAILED menu (M6 brief §3.2.4): a standalone island with no Loadout
 * providers. ↑↓ / W S move, Enter selects, Esc / Backspace go to the menu, R
 * opens recruiter mode; a connected pad drives the same menu. Every item is a
 * real link, so the page works without JS.
 */
export function FailMenu() {
  const router = useRouter();
  const campaign = useCampaignMiss();
  const items = campaign ? [MENU, MISSIONS, RECRUITER] : [MENU, RECRUITER];
  const go = useCallback((href: string) => router.push(href), [router]);

  const nav = useMenuNav({
    count: items.length,
    onSelect: (i) => {
      const item = items[i];
      if (item) go(item.href);
    },
    onBack: () => go("/menu"),
  });
  const navRef = useRef({ nav, items });
  useEffect(() => {
    navRef.current = { nav, items };
  });

  // Sound only if audio was already unlocked earlier in this visit. Never unlock here.
  // On a client navigation (not a hard load), focus the first item.
  useEffect(() => {
    if (isUnlocked() && safeGet(STORAGE_KEYS.sound) !== "off") play("fail");
    try {
      const entry = performance.getEntriesByType("navigation")[0];
      if (entry && entry.name !== window.location.href) navRef.current.nav.focusItem(0);
    } catch {
      // no navigation timing: leave focus alone
    }
  }, []);

  // R → recruiter mode.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isTextField(e.target)) return;
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        go("/recruiter");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // A pad drives the same menu (poller loads on the first connected pad).
  useEffect(() => {
    if (typeof navigator === "undefined" || !("getGamepads" in navigator)) return;
    let stop: (() => void) | null = null;
    let cancelled = false;
    const begin = () => {
      if (stop || cancelled) return;
      stop = () => {};
      import("@/lib/input/gamepad")
        .then(({ startGamepad }) => {
          if (cancelled) return;
          stop = startGamepad({
            onInput: (input) => {
              setInputMode("pad");
              const { nav: n, items: list } = navRef.current;
              if (input === "up" || input === "down") n.move(n.active + (input === "down" ? 1 : -1));
              else if (input === "select") go(list[n.active]?.href ?? "/menu");
              else if (input === "back" || input === "menu") go("/menu");
            },
            onScroll: (dy) => window.scrollBy(0, dy),
            onConnect: () => setInputMode("pad"),
            onDisconnect: () => setInputMode("keyboard"),
          });
        })
        .catch(() => {
          stop = null;
        });
    };
    window.addEventListener("gamepadconnected", begin);
    try {
      if (Array.from(navigator.getGamepads()).some((p) => p?.connected)) begin();
    } catch {
      // no pads
    }
    return () => {
      cancelled = true;
      window.removeEventListener("gamepadconnected", begin);
      stop?.();
    };
  }, [go]);

  const onClick = (href: string) => (e: MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(href);
  };

  return (
    <nav aria-label="Where to next" className="mt-8">
      <ul onKeyDown={nav.onKeyDown}>
        {items.map((item, i) => (
          <li key={item.id}>
            <MenuItem
              index={String(i + 1).padStart(2, "0")}
              label={item.label}
              plain={item.plain}
              href={item.href}
              active={nav.active === i}
              descriptionId={`fail-${item.id}`}
              tabbable={nav.active === i}
              itemRef={nav.register(i)}
              onActivate={() => nav.move(i, false)}
              onSelect={onClick(item.href)}
              labelSize="mission"
            />
            <span id={`fail-${item.id}`} className="sr-only">
              Goes to {item.plain === "Menu" ? "the main menu" : item.plain === "Projects" ? "the project list" : "the one-page recruiter view"}.
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const truncate = (s: string, max = 40) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

/** Show the path as typed (decoded); it's always rendered as a text node. */
function readable(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/** ROUTE / STATUS / MISSIONS ON FILE readouts. ROUTE and MISSIONS are client-only and sit last, so nothing shifts. */
export function FailReadouts({ missionsOnFile }: { missionsOnFile: number }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const campaign = useCampaignMiss();
  const row = "flex items-baseline gap-2";
  const leader = <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-line-strong" />;
  return (
    <dl className="mt-6 space-y-2 font-mono text-xs tracking-[0.08em] uppercase">
      <div className={row}>
        <dt className="shrink-0 text-text-2">Status</dt>
        {leader}
        <dd className="text-right text-text-0">404 · Not found</dd>
      </div>
      {hydrated ? (
        <div className={row}>
          <dt className="shrink-0 text-text-2">Route</dt>
          {leader}
          <dd className="min-w-0 truncate text-right text-[13px] tracking-normal text-text-0 normal-case" title={readable(pathname)}>
            {truncate(readable(pathname))}
          </dd>
        </div>
      ) : null}
      {campaign && missionsOnFile > 0 ? (
        <div className={row}>
          <dt className="shrink-0 text-text-2">Missions on file</dt>
          {leader}
          <dd className="text-right text-data tabular-nums">{String(missionsOnFile).padStart(2, "0")}</dd>
        </div>
      ) : null}
    </dl>
  );
}

/** Bottom-strip control hints; pad glyphs when a pad was the last input. */
export function FailHints() {
  const hints: { keys: string[]; label: string }[] = [
    { keys: ["↑", "↓"], label: "Navigate" },
    { keys: ["Enter"], label: "Select" },
    { keys: ["Esc"], label: "Main menu" },
  ];
  return (
    <span className="hidden items-center gap-6 font-mono text-[11px] tracking-[0.08em] text-text-1 uppercase pointer-fine:flex">
      {hints.map((h) => (
        <span key={h.label} className="flex items-center gap-1.5 whitespace-nowrap">
          <InputCaps keys={h.keys} /> {h.label}
        </span>
      ))}
      <span className="hidden items-center gap-1.5 whitespace-nowrap lg:flex">
        <InputCaps keys={["R"]} /> Recruiter mode
      </span>
    </span>
  );
}
