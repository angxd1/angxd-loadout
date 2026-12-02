import { Label } from "@/components/hud/Label";
import { Readout } from "@/components/hud/Readout";
import { Frame } from "@/components/hud/Frame";
import { keepSegments } from "@/components/hud/NoBreak";
import { filled, filledList, shortSchool, splitStatus, type Operator } from "@/lib/content";
import { ContactActions } from "./ContactActions";
import { ProofBar } from "./ProofBar";
import { StatusChip } from "./StatusChip";

/** Above-the-fold identity: name, role, status, proof bar, links. */
export function Hero({ operator }: { operator: Operator }) {
  const status = filled(operator.status) ? splitStatus(operator.status) : undefined;
  const headline = filled(operator.headline) ? operator.headline : operator.role;

  const readout = [
    filled(operator.location) && { key: "Location", value: operator.location },
    filled(operator.school) && { key: "School", value: shortSchool(operator.school) },
    filled(operator.graduation) && { key: "Grad", value: operator.graduation },
  ].filter((r): r is { key: string; value: string } => Boolean(r));

  return (
    <section aria-labelledby="operator-name" className="pt-10 sm:pt-16">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <Label>{"// Operator"}</Label>
          <h1
            id="operator-name"
            className="mt-2 font-display text-[56px] leading-[0.95] font-bold tracking-[0.04em] text-text-0 uppercase sm:text-[88px]"
          >
            {operator.name}
          </h1>
          <p className="mt-3 text-[17px] font-medium text-text-1 sm:text-xl">{keepSegments(headline)}</p>
          {status ? (
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <StatusChip>{status.headline}</StatusChip>
              {status.detail ? <span className="text-sm text-text-2 capitalize-first">{status.detail}</span> : null}
            </div>
          ) : null}
          {filled(operator.availability) ? (
            <p className="mt-3 font-mono text-xs tracking-[0.08em] text-text-1 uppercase">{keepSegments(operator.availability)}</p>
          ) : null}
        </div>
        {readout.length > 0 ? (
          <div className="hidden lg:col-span-4 lg:block">
            <Frame label="Readout">
              <Readout rows={readout} />
            </Frame>
          </div>
        ) : null}
      </div>

      <div className="mt-8 space-y-6">
        <ProofBar items={filledList(operator.proofBar)} />
        <ContactActions links={operator.links} />
      </div>
    </section>
  );
}
