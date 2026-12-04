"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { Label } from "@/components/hud/Label";
import { DeploymentsReadout } from "@/components/hud/LiveStats";
import { StatusChip } from "@/components/recruiter/StatusChip";
import { MenuItem } from "@/components/hud/MenuItem";
import { useScreenTransition } from "@/components/hud/ScreenTransition";
import { useSound } from "@/lib/audio/AudioProvider";
import { useMenuNav } from "@/lib/input/useMenuNav";
import { usePhone } from "@/lib/input/usePhone";
import { actionHref, clearLastMenu, peekLastMenu, type MenuEntry } from "@/lib/menu";
import { MenuPreview, PreviewBody } from "./MenuPreview";

/**
 * Main menu (DESIGN.md §2/§5): stacked list left, live preview right.
 * Keyboard ↑↓ / W S / Home / End / Enter / Esc, mouse hover-to-focus, and a
 * touch accordion below 768px where each item expands its own preview.
 */
export function MainMenu({ entries, name, status }: { entries: MenuEntry[]; name: string; status?: string }) {
  const router = useRouter();
  const transition = useScreenTransition();
  const { play } = useSound();
  const phone = usePhone();
  const [collapsed, setCollapsed] = useState(false);
  // Backing out of a screen: start on its menu item.
  const [returning] = useState(() => {
    const id = peekLastMenu();
    const index = id ? entries.findIndex((e) => e.id === id) : -1;
    return index >= 0 ? index : null;
  });

  const select = useCallback(
    (index: number) => {
      const entry = entries[index];
      if (!entry) return;
      play("confirm");
      const { action } = entry;
      if (action.type === "open") {
        window.open(action.href, "_blank", "noopener");
      } else if (action.type === "options") {
        const scope = document.querySelector(phone ? `#menu-panel-${entry.id}` : "[data-menu-preview]");
        scope?.querySelector<HTMLElement>("[data-options-controls] button")?.focus();
      } else {
        transition(() => router.push(action.href));
      }
    },
    [entries, phone, play, router, transition],
  );

  const back = useCallback(() => {
    play("back");
    transition(() => router.push("/"));
  }, [play, router, transition]);

  const nav = useMenuNav({
    count: entries.length,
    initial: returning ?? 0,
    onMove: () => play("tick"),
    onSelect: select,
    onBack: back,
  });

  // Arriving from the title by a press: focus the first item, then tidy the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    clearLastMenu();
    if (returning !== null) {
      nav.focusItem(returning);
    } else if (params.get("from") === "title") {
      nav.focusItem(0);
      window.history.replaceState(null, "", "/menu");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const onItemClick = (index: number) => (e: MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const entry = entries[index];
    if (phone && entry && entry.id !== "recruiter") {
      // Accordion: tap expands (collapsing the others); tapping the open one closes it.
      if (index === nav.active && !collapsed) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
        nav.move(index, false);
        play("tick");
      }
      return;
    }
    select(index);
  };

  const primary = entries.filter((e) => e.id !== "recruiter");
  const secondary = entries.find((e) => e.id === "recruiter");
  const secondaryIndex = secondary ? entries.indexOf(secondary) : -1;
  const active = entries[nav.active] ?? entries[0];

  const item = (entry: MenuEntry, i: number) => {
    const isActive = i === nav.active;
    const expanded = phone && entry.id !== "recruiter" ? isActive && !collapsed : undefined;
    const href = actionHref(entry.action);
    return (
      <li key={entry.id}>
        <span id={`menu-desc-${entry.id}`} className="sr-only">
          {entry.description}
        </span>
        <MenuItem
          index={entry.index}
          label={entry.label}
          plain={entry.plain}
          href={href}
          external={entry.action.type === "open"}
          active={isActive}
          variant={entry.id === "recruiter" ? "secondary" : "primary"}
          descriptionId={`menu-desc-${entry.id}`}
          tabbable={isActive}
          itemRef={nav.register(i)}
          onActivate={() => nav.move(i, false)}
          onSelect={onItemClick(i)}
          expanded={expanded}
          controls={expanded !== undefined ? `menu-panel-${entry.id}` : undefined}
        />
        {entry.id !== "recruiter" ? (
          <div
            id={`menu-panel-${entry.id}`}
            hidden={!(isActive && !collapsed)}
            className="border-l-2 border-line pt-3 pr-1 pb-5 pl-4 md:hidden"
          >
            {isActive && !collapsed ? <PreviewBody entry={entry} onCta={() => select(i)} compact /> : null}
          </div>
        ) : null}
      </li>
    );
  };

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="min-w-0 md:col-span-5">
          <Label>{"// "}Main menu</Label>
          <h1 className="sr-only">Main menu — portfolio of {name}</h1>
          <p className="mt-2 max-w-[440px] text-[15px] leading-relaxed text-text-1 lg:text-[17px]">
            Portfolio of {name}. Pick a section, or open Recruiter Mode<span className="hidden md:inline"> for the one-page version</span>.
          </p>
          {status ? (
            <p className="mt-3">
              <StatusChip>{status}</StatusChip>
            </p>
          ) : null}
          <nav aria-label="Main menu" className="mt-6 md:mt-8">
            <ul onKeyDown={nav.onKeyDown} className="relative border-l-2 border-line">
              {primary.map((entry) => item(entry, entries.indexOf(entry)))}
            </ul>
            {secondary ? (
              <>
                <hr aria-hidden="true" className="my-6 w-4/5 border-line" />
                <ul onKeyDown={nav.onKeyDown} className="border-l-2 border-transparent">{item(secondary, secondaryIndex)}</ul>
              </>
            ) : null}
          </nav>
          <DeploymentsReadout />
        </div>
        <div className="hidden md:col-span-7 md:block">
          {active ? (
            <div className="h-[min(640px,max(520px,calc(100dvh-64px-104px-96px)))]">
              <MenuPreview entry={active} onCta={() => select(nav.active)} />
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
