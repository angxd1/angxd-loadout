import type { Operator } from "@/lib/content";
import { filled } from "@/lib/content";
import { CopyEmailButton } from "./CopyEmailButton";

const base =
  "inline-flex h-12 items-center justify-center gap-2 px-4 font-mono text-[13px] font-medium tracking-[0.08em] uppercase transition-colors duration-[120ms] ease-out";
const ghost = `${base} border border-line text-text-0 hover:bg-bg-2`;
const primary = `${base} bg-accent text-bg-0 hover:bg-[#ffb83d]`;

/** Resume (primary), GitHub, LinkedIn, Email (+copy). Each is one click. */
export function ContactActions({ links }: { links: Operator["links"] }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3" aria-label="Contact links">
      {filled(links.resume) ? (
        <li>
          <a href={links.resume} target="_blank" rel="noopener" className={`${primary} w-full`}>
            Resume <span aria-hidden="true">↓</span>
            <span className="sr-only">(PDF, opens in new tab)</span>
          </a>
        </li>
      ) : null}
      {filled(links.github) ? (
        <li>
          <a href={links.github} target="_blank" rel="noopener noreferrer" className={`${ghost} w-full`}>
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </li>
      ) : null}
      {filled(links.linkedin) ? (
        <li>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={`${ghost} w-full`}>
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </li>
      ) : null}
      {filled(links.email) ? (
        <li className="flex gap-2">
          <a href={`mailto:${links.email}`} className={`${ghost} min-w-0 flex-1`}>
            Email
          </a>
          <CopyEmailButton email={links.email} />
        </li>
      ) : null}
    </ul>
  );
}
