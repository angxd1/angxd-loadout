"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

type MenuNavOptions = {
  count: number;
  initial?: number;
  /** Called when the active index changes by keyboard or pointer. */
  onMove?: (index: number) => void;
  onSelect?: (index: number) => void;
  onBack?: () => void;
};

function isTextField(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

/**
 * Keyboard model for vertical menus (DESIGN.md §12): ↑↓ / W S with wrap,
 * Home/End, Enter/Space select, Esc/Backspace back. Roving tabindex: only the
 * active item is in the tab order, and DOM focus follows the active index.
 */
export function useMenuNav({ count, initial = 0, onMove, onSelect, onBack }: MenuNavOptions) {
  const [active, setActive] = useState(initial);
  const activeRef = useRef(initial);
  const refs = useRef<(HTMLElement | null)[]>([]);

  const move = useCallback(
    (index: number, focus = true) => {
      if (count === 0) return;
      const next = ((index % count) + count) % count;
      if (activeRef.current !== next) {
        activeRef.current = next;
        setActive(next);
        onMove?.(next);
      }
      if (focus) refs.current[next]?.focus({ preventScroll: false });
    },
    [count, onMove],
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      switch (e.key) {
        case "ArrowDown":
        case "s":
        case "S":
          e.preventDefault();
          move(active + 1);
          break;
        case "ArrowUp":
        case "w":
        case "W":
          e.preventDefault();
          move(active - 1);
          break;
        case "Home":
          e.preventDefault();
          move(0);
          break;
        case "End":
          e.preventDefault();
          move(count - 1);
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          onSelect?.(active);
          break;
      }
    },
    [active, count, move, onSelect],
  );

  // On a direct load nothing is focused yet: let ↑↓ / W S pick up the menu from the page body.
  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      const down = e.key === "ArrowDown" || e.key === "s" || e.key === "S";
      const up = e.key === "ArrowUp" || e.key === "w" || e.key === "W";
      if (!down && !up) return;
      e.preventDefault();
      move(activeRef.current + (down ? 1 : -1));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [move]);

  // Esc / Backspace go back from anywhere on the screen (not while typing).
  useEffect(() => {
    if (!onBack) return;
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape" || (e.key === "Backspace" && !isTextField(e.target))) {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onBack]);

  const register = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      refs.current[index] = el;
    },
    [],
  );

  return { active, move, onKeyDown, register, focusItem: (i: number) => refs.current[i]?.focus() };
}
