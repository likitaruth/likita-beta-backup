import { ViewTransition } from "react";
import { ProjectMedia } from "@/components/ui/project-media";
import type { Project } from "@/content/projects";

/** The covers, stacked; the active one wipes in (same .works-layer motion as the live section). */
export function WorksLayers({ projects, index, prev, sizes, tall = false }: { projects: readonly Project[]; index: number; prev: number | null; sizes: string; tall?: boolean }) {
  return projects.map((pr, i) => (
    <div key={pr.slug} data-state={i === index ? "in" : i === prev ? "out" : "pre"} aria-hidden={i !== index} className="works-layer absolute inset-0">
      <ViewTransition name={`project-${pr.slug}-media`} share={{ "nav-forward": "morph", default: "none" }} default="none">
        <div className="wv-media absolute inset-0" data-slug={pr.slug}>
          <ProjectMedia media={tall ? (pr.worksMedia ?? pr.media) : pr.media} sizes={sizes} priority={i === 0} active={i === index} className="select-none object-cover" />
        </div>
      </ViewTransition>
    </div>
  ));
}
