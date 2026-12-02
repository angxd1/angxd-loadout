import type { Metadata } from "next";
import Link from "next/link";
import { AboutSection } from "@/components/recruiter/AboutSection";
import { ContactSection } from "@/components/recruiter/ContactSection";
import { ExperienceSection } from "@/components/recruiter/ExperienceSection";
import { Hero } from "@/components/recruiter/Hero";
import { ProjectsSection, splitMissions } from "@/components/recruiter/ProjectsSection";
import { SkillsSection, skillGroups } from "@/components/recruiter/SkillsSection";
import { TopBar, type NavItem } from "@/components/recruiter/TopBar";
import { content, getMissions } from "@/lib/content";
import { FULL_EXPERIENCE_LIVE } from "@/lib/flags";
import { baseMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  title: { absolute: `${content.operator.name} — ${content.operator.role}` },
  alternates: { canonical: "/recruiter" },
  // Child openGraph replaces the parent's, so re-include the base fields + the OG image route.
  openGraph: {
    ...baseMetadata.openGraph,
    url: "/recruiter",
    images: [{ url: "/opengraph-image", type: "image/png", width: 1200, height: 630, alt: `${content.operator.name} — ${content.operator.role}` }],
  },
};

/** Recruiter mode: plain, fast, server-rendered. No boot, sound, motion or API. */
export default function RecruiterPage() {
  const missions = getMissions();
  const { full, compact } = splitMissions(missions);

  // Only sections with something to show are rendered (and listed in the nav).
  const sections = [
    { id: "projects", label: "Projects", show: full.length + compact.length > 0 },
    { id: "experience", label: "Experience", show: content.squads.length > 0 },
    { id: "skills", label: "Skills", show: skillGroups(content.loadout).length > 0 },
    { id: "about", label: "About", show: true },
    { id: "contact", label: "Contact", show: true },
  ].filter((s) => s.show);
  const nav: NavItem[] = sections.map(({ id, label }) => ({ id, label }));
  const indexOf = (id: string) => sections.findIndex((s) => s.id === id) + 2; // 01 is the hero

  return (
    <>
      <TopBar callsign={content.operator.callsign} items={nav} />
      <main id="main" className="mx-auto max-w-[1120px] space-y-16 px-4 sm:px-6 md:space-y-24">
        <span id="top" />
        <Hero operator={content.operator} />
        {sections.some((s) => s.id === "projects") ? <ProjectsSection missions={missions} index={indexOf("projects")} /> : null}
        {sections.some((s) => s.id === "experience") ? <ExperienceSection squads={content.squads} index={indexOf("experience")} /> : null}
        {sections.some((s) => s.id === "skills") ? <SkillsSection content={content} index={indexOf("skills")} /> : null}
        <AboutSection content={content} index={indexOf("about")} />
        <ContactSection operator={content.operator} index={indexOf("contact")} />
        {FULL_EXPERIENCE_LIVE ? (
          <p>
            <Link href="/" className="font-mono text-xs tracking-[0.08em] text-text-1 uppercase hover:text-accent">
              ▶ Launch full experience
            </Link>
          </p>
        ) : null}
      </main>
    </>
  );
}
