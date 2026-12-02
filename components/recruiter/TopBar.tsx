"use client";

import { useEffect, useState } from "react";
import { Emblem } from "@/components/hud/Emblem";

export type NavItem = { id: string; label: string };

/**
 * Sticky 64px bar: emblem + file label, and section nav (≥768px) whose current
 * item gets an amber underline. Works without JS (plain anchor links).
 */
export function TopBar({ callsign, items }: { callsign: string; items: NavItem[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(`${i.id}-section`))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0 || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setCurrent(visible[0].target.id.replace(/-section$/, ""));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg-0/85 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-3">
          <Emblem variant="mark" size={32} />
          <span className="font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase">
            {callsign} {"// Operator file"}
          </span>
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex gap-6">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}-section`}
                  aria-current={current === item.id ? "true" : undefined}
                  className={`border-b-2 py-1 font-mono text-xs tracking-[0.08em] uppercase transition-colors duration-[120ms] hover:text-text-0 ${
                    current === item.id ? "border-accent text-text-0" : "border-transparent text-text-2"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
