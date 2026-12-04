import Link from "next/link";

/**
 * Ghost link used for RECRUITER MODE on the title and in the HUD. Its own
 * module so the title screen doesn't pull in the HUD and its live layer.
 */
export function RecruiterLink({ compactOnPhone = false }: { compactOnPhone?: boolean }) {
  return (
    <Link
      href="/recruiter"
      aria-label="Recruiter mode"
      className="inline-flex h-11 items-center border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] whitespace-nowrap text-text-0 uppercase transition-colors duration-[120ms] hover:bg-bg-2 focus-visible:border-accent md:h-10"
    >
      {compactOnPhone ? (
        <>
          <span className="md:hidden">Recruiter</span>
          <span className="hidden md:inline">Recruiter mode</span>
        </>
      ) : (
        "Recruiter mode"
      )}
      <span aria-hidden="true">&nbsp;↗</span>
    </Link>
  );
}
