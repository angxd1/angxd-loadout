import Image from "next/image";
import { Emblem } from "@/components/hud/Emblem";
import { Frame } from "@/components/hud/Frame";
import { Medal } from "@/components/hud/Medal";
import { SectionHeading } from "@/components/hud/SectionHeading";
import { filled, type Content } from "@/lib/content";
import { availableMedia } from "@/lib/content/media";

export function AboutSection({ content, index }: { content: Content; index: number }) {
  const { operator } = content;
  const photo = availableMedia([operator.photo], `Portrait of ${operator.name}`)[0];
  const fieldPhoto = availableMedia([operator.fieldPhoto], `${operator.name}`)[0];
  const stats = content.serviceRecord.filter((s) => filled(s.value) && filled(s.label));
  const emblems = content.emblems.filter((e) => filled(e.title));

  return (
    <section aria-labelledby="about" id="about-section" className="scroll-mt-20">
      <SectionHeading index={index} title="About" id="about" />
      {filled(operator.bio) ? <p className="mb-8 max-w-3xl text-[17px] leading-relaxed text-text-0">{operator.bio}</p> : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <Frame label="Operator" className="lg:col-span-4">
          <div className="chamfer relative mb-5 flex aspect-[4/5] max-h-64 w-full items-center justify-center bg-bg-0">
            {photo ? (
              <>
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 320px, 100vw" className="object-cover" />
                <Emblem variant="mark" size={32} className="absolute right-2 bottom-2" />
              </>
            ) : (
              <Emblem size={120} />
            )}
          </div>
          <p className="font-display text-2xl font-bold tracking-[0.04em] text-text-0 uppercase">{operator.name}</p>
          <dl className="mt-3 space-y-2 text-[15px] leading-relaxed text-text-1">
            {filled(operator.school) ? (
              <div>
                <dt className="sr-only">School</dt>
                <dd>{operator.school}</dd>
              </div>
            ) : null}
            {filled(operator.graduation) ? (
              <div className="flex gap-2">
                <dt className="font-mono text-xs leading-6 tracking-[0.08em] text-text-2 uppercase">Grad</dt>
                <dd>{operator.graduation}</dd>
              </div>
            ) : null}
            {filled(operator.location) ? (
              <div className="flex gap-2">
                <dt className="font-mono text-xs leading-6 tracking-[0.08em] text-text-2 uppercase">Base</dt>
                <dd>{operator.location}</dd>
              </div>
            ) : null}
          </dl>
        </Frame>

        <div className="flex flex-col gap-6 lg:col-span-8">
          {stats.length > 0 ? (
            <Frame label="Service record">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-6 lg:flex lg:gap-0">
                {stats.map((s, i) => (
                  <div
                    key={s.label}
                    className={`flex flex-col lg:flex-1 lg:px-4 ${i > 0 ? "lg:tick-rule" : "lg:pl-0"} ${
                      i === stats.length - 1 && stats.length % 2 === 1 ? "col-span-2" : ""
                    }`}
                  >
                      <dt className="order-2 mt-2 font-mono text-[11px] leading-snug tracking-[0.08em] text-text-2 uppercase">{s.label}</dt>
                      <dd className="order-1 font-mono text-[32px] leading-none font-medium text-data tabular-nums sm:text-[40px]">{s.value}</dd>
                      {filled(s.detail) ? <dd className="order-3 mt-1 text-[13px] leading-snug text-text-2">{s.detail}</dd> : null}
                  </div>
                ))}
              </dl>
            </Frame>
          ) : null}

          {emblems.length > 0 || fieldPhoto ? (
            <div className={fieldPhoto && emblems.length > 0 ? "grid gap-6 sm:grid-cols-5" : "grid gap-6"}>
              {emblems.length > 0 ? (
                <Frame label="Emblems" className={fieldPhoto ? "sm:col-span-3" : ""}>
                  <ul className={`grid gap-4 ${fieldPhoto ? "" : "sm:grid-cols-3"}`}>
                    {emblems.map((e) => (
                      <li key={e.id} className="flex items-center gap-3">
                        <Medal id={e.id} size={48} />
                        <div>
                          <p className="font-display text-lg leading-tight font-bold tracking-[0.06em] text-text-0 uppercase">{e.title}</p>
                          {filled(e.subtitle) ? <p className="text-[13px] text-text-2">{e.subtitle}</p> : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </Frame>
              ) : null}

              {fieldPhoto ? (
                <Frame label="Field photo" className={emblems.length > 0 ? "sm:col-span-2" : ""}>
                  <figure>
                    <div className="chamfer relative mx-auto aspect-square w-full max-w-72 overflow-hidden bg-bg-0">
                      <Image
                        src={fieldPhoto.src}
                        alt={fieldPhoto.alt}
                        fill
                        sizes="(min-width: 640px) 288px, 100vw"
                        className="object-cover object-[50%_35%]"
                      />
                    </div>
                    {fieldPhoto.caption ? (
                      <figcaption className="mt-3 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{fieldPhoto.caption}</figcaption>
                    ) : null}
                  </figure>
                </Frame>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
