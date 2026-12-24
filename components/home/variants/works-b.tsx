"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, type KeyboardEvent } from "react";
import { Pill } from "@/components/ui/pill";
import { ArrowRight } from "@/components/ui/icons";
import type { Project } from "@/content/projects";
import { EXTRA, useWorks } from "./use-works";
import { WorksLayers } from "./works-layers";

/** Variant B, "Colour spread": one full-width project card in the About palette, with a four-up picker below. */
export function WorksB({ projects, ctaLabel }: { projects: readonly Project[]; ctaLabel: string }) {
  const n = projects.length;
  const { index, prev, auto, select, next, rootProps, hoverProps } = useWorks(n);
  const uid = useId();
  const p = projects[index], x = EXTRA[p.slug];

  const onKeyDown = (e: KeyboardEvent) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? (index + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (index + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    select(to);
    document.getElementById(`${uid}t${to}`)?.focus();
  };

  return (
    <div {...rootProps} className="wb">
      <div role="tabpanel" id={`${uid}p`} aria-labelledby={`${uid}t${index}`} className="wb-card" data-tone={index % 4}>
        <div className="wb-side"><div key={p.slug} className="wb-copy works-panel">
          <p className="wb-kind">{x?.kind}</p>
          <h3 className="wb-title"><i aria-hidden>/</i>{p.title}</h3>
          <p className="wb-text">{p.blurb ?? p.description}</p>
          <div className="wb-foot">
            {x && <p className="wb-fact"><b>{x.lead}</b>{x.rest}</p>}
            <Pill variant="solid" href={p.href} transitionTypes={["nav-forward"]} aria-label={`${ctaLabel}: ${p.title}`} className="wb-cta">{ctaLabel}<ArrowRight /></Pill>
          </div>
        </div></div>
        <Link href={p.href} transitionTypes={["nav-forward"]} aria-hidden tabIndex={-1} className="wb-stage">
          <WorksLayers projects={projects} index={index} prev={prev} sizes="(min-width:1024px) 730px, 100vw" tall />
        </Link>
      </div>
      <div role="tablist" aria-label="Selected works" onKeyDown={onKeyDown} className="wb-tabs">
        {projects.map((pr, i) => {
          const on = i === index;
          return (
            <button key={pr.slug} id={`${uid}t${i}`} type="button" role="tab" aria-selected={on} aria-controls={`${uid}p`} tabIndex={on ? 0 : -1} onClick={() => select(i)} {...hoverProps(i)} className="wb-tab">
              {on && <span aria-hidden data-run={auto} onAnimationEnd={next} className="works-progress wv-progress" />}
              <span className="wb-thumb"><Image src={pr.media.type === "video" ? pr.media.poster : pr.media.src} alt="" fill sizes="80px" className="object-cover" /></span>
              <span className="wb-name">{pr.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
