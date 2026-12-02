import { Label } from "./Label";

/** `02 // PROJECTS` index label, plain H2, and a rule to the right. */
export function SectionHeading({ index, title, id }: { index: number; title: string; id: string }) {
  const num = String(index).padStart(2, "0");
  return (
    <div className="mb-8">
      <Label>
        {`${num} // ${title}`}
      </Label>
      <div className="mt-1 flex items-center gap-4">
        <h2 id={id} className="font-display text-[32px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase sm:text-[40px]">
          {title}
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
