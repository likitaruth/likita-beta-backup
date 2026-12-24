"use client";

import Link from "next/link";
import { useId } from "react";
import { Pill } from "@/components/ui/pill";
import { ArrowRight } from "@/components/ui/icons";
import type { Project } from "@/content/projects";
import { EXTRA, useWorks } from "./use-works";
import { WorksLayers } from "./works-layers";

/** Variant A, "Open index": the chosen project opens inside the list; the cover beside it carries no overlay. */
export function WorksA({ projects, ctaLabel }: { projects: readonly Project[]; ctaLabel: string }) {
  const { index, prev, auto, select, next, rootProps, hoverProps } = useWorks(projects.length);
  const uid = useId();
  const p = projects[index];
  return (
    <div {...rootProps} className="wa">
      <Link href={p.href} transitionTypes={["nav-forward"]} aria-hidden tabIndex={-1} className="wa-stage">
        <WorksLayers projects={projects} index={index} prev={prev} sizes="(min-width:1280px) 800px, 100vw" />
      </Link>
      <div className="wa-list">
        {projects.map((pr, i) => {
          const on = i === index, x = EXTRA[pr.slug];
          return (
            <div key={pr.slug} className="wa-row" data-on={on} {...hoverProps(i)}>
              {on && <span aria-hidden data-run={auto} onAnimationEnd={next} className="works-progress wv-progress" />}
              <h3>
                <button type="button" id={`${uid}h${i}`} aria-expanded={on} aria-controls={`${uid}b${i}`} onClick={() => select(i)} className="wa-head">
                  <span className="wa-title"><i aria-hidden>/</i>{pr.title}</span>
                  <span className="wa-kind">{x?.kind}</span>
                </button>
              </h3>
              <div id={`${uid}b${i}`} role="region" aria-labelledby={`${uid}h${i}`} inert={!on} className="wa-body">
                <div>
                  <p className="wa-text">{pr.blurb ?? pr.description}</p>
                  {x && <p className="wa-fact"><b>{x.lead}</b> {x.rest}</p>}
                  <Pill variant="solid" href={pr.href} transitionTypes={["nav-forward"]} aria-label={`${ctaLabel}: ${pr.title}`}>{ctaLabel}<ArrowRight /></Pill>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
