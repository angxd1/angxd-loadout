"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useGo } from "@/lib/input/useScreenNav";

/** Internal link that plays the confirm cue and the screen wipe (usable from server components). */
export function GoLink({ href, className, children, ariaLabel }: { href: string; className?: string; children: ReactNode; ariaLabel?: string }) {
  const { link } = useGo();
  return (
    <Link href={href} onClick={link(href)} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
