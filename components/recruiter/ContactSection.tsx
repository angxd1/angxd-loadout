import { Frame } from "@/components/hud/Frame";
import { keepHyphenated } from "@/components/hud/NoBreak";
import { SectionHeading } from "@/components/hud/SectionHeading";
import { filled, splitStatus, type Operator } from "@/lib/content";
import { ContactActions } from "./ContactActions";

export function ContactSection({ operator, index }: { operator: Operator; index: number }) {
  const status = filled(operator.status) ? splitStatus(operator.status) : undefined;
  return (
    <section aria-labelledby="contact" id="contact-section" className="scroll-mt-20">
      <SectionHeading index={index} title="Contact" id="contact" />
      <Frame>
        {status ? (
          <>
            <p className="font-display text-[28px] leading-tight font-bold tracking-[0.06em] text-text-0 uppercase sm:text-[32px]">
              {keepHyphenated(status.headline)}
            </p>
            {status.detail ? <p className="mt-2 text-text-1 capitalize-first">{status.detail}.</p> : null}
          </>
        ) : null}
        {filled(operator.links.email) ? (
          <p className="mt-4 font-mono text-sm tracking-[0.04em] text-text-0">
            <span className="text-text-2">EMAIL // </span>
            <a href={`mailto:${operator.links.email}`} className="underline decoration-line-strong underline-offset-4 hover:decoration-accent">
              {operator.links.email}
            </a>
          </p>
        ) : null}
        <div className="mt-6">
          <ContactActions links={operator.links} />
        </div>
      </Frame>
    </section>
  );
}
