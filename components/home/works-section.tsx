import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { WorksSpread } from "./works-spread";
import type { Project } from "@/content/projects";

/**
 * Selected Works section shell (raised surface). On the same 1312px grid as the hero and Me in Brief.
 * All interaction lives in WorksSpread.
 */
export function WorksSection({ projects, eyebrow, ctaLabel, allLabel }: { projects: readonly Project[]; eyebrow: string; ctaLabel: string; allLabel: string }) {
  return (
    <section id="selected-work" aria-labelledby="works-eyebrow" className="overflow-x-clip bg-raised">
      <div className="page-shell flex flex-col gap-8 py-14 md:gap-10 md:py-[72px]">
        <div className="flex items-center justify-between">
          <h2 id="works-eyebrow" className="t-eyebrow text-fg-muted">{eyebrow}</h2>
          <Link href="/works" transitionTypes={["nav-forward"]} className="group/all -my-2 inline-flex items-center gap-2 py-2 text-[14px] font-semibold text-fg transition-colors duration-200 hover:text-accent-soft">
            {allLabel}
            <ArrowRight className="size-4 transition-transform duration-300 ease-out-quint group-hover/all:translate-x-0.5" />
          </Link>
        </div>
        <WorksSpread projects={projects} ctaLabel={ctaLabel} />
      </div>
    </section>
  );
}
