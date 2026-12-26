"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { Pill } from "@/components/ui/pill";
import { ProjectMedia } from "@/components/ui/project-media";
import { useReducedMotionSafe } from "@/lib/motion";
import type { Project } from "@/content/projects";

/** Selection + autoplay. Autoplay stops for good after the first manual choice. */
function useWorks(n: number) {
  const reduced = useReducedMotionSafe();
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [auto, setAuto] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const select = useCallback((i: number, manual = true) => {
    if (manual) setAuto(false);
    setIndex((cur) => {
      if (cur === i) return cur;
      setPrev(cur);
      return i;
    });
  }, []);

  useEffect(() => {
    setAuto(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced);
  }, [reduced]);

  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.5 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    index, prev, auto, select,
    next: () => auto && select((index + 1) % n, false),
    rootProps: {
      ref: root,
      "data-running": auto && inView && !paused,
      onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setPaused(true); },
      onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setPaused(false); },
      onFocus: () => setPaused(true),
      onBlur: (e: React.FocusEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); },
    },
    /** Mouse hover selects after a short intent delay. */
    hoverProps: (i: number) => ({
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => select(i), 120);
      },
      onPointerLeave: () => clearTimeout(timer.current),
    }),
  };
}

/** The covers, stacked; the active one wipes in. */
function WorksLayers({ projects, index, prev}: { projects: readonly Project[]; index: number; prev: number | null }) {
  return projects.map((pr, i) => (
    <div key={pr.slug} data-state={i === index ? "in" : i === prev ? "out" : "pre"} aria-hidden={i !== index} className="works-layer absolute inset-0">
      <ViewTransition name={`project-${pr.slug}-media`} share={{ "nav-forward": "morph", default: "none" }} default="none">
        <div className="ws-media absolute inset-0" data-slug={pr.slug}>
          <ProjectMedia media={pr.worksMedia ?? pr.media} sizes="(min-width:1024px) 730px, 100vw" priority={i === 0} active={i === index} className="select-none object-cover" />
        </div>
      </ViewTransition>
    </div>
  ));
}

/**
 * Selected Works, "colour spread": one full-width project card in the Me in Brief palette, with a four-up picker below.
 *
 *  - Hover (mouse only, 120 ms intent), click/tap and arrow keys/Home/End select. The picker is a tablist, the card its panel.
 *  - Autoplay: fine pointers without reduced motion only, while on screen, paused on hover/focus, off for good after the
 *    first manual selection. The active tab's progress line is the timer (its animationend advances).
 *  - Reduced motion: no autoplay; covers cross-fade instead of wiping.
 */
export function WorksSpread({ projects, ctaLabel }: { projects: readonly Project[]; ctaLabel: string }) {
  const n = projects.length;
  const { index, prev, auto, select, next, rootProps, hoverProps } = useWorks(n);
  const uid = useId();
  const p = projects[index];

  const onKeyDown = (e: KeyboardEvent) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? (index + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (index + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    select(to);
    document.getElementById(`${uid}t${to}`)?.focus();
  };

  return (
    <div {...rootProps} className="ws">
      <div role="tabpanel" id={`${uid}p`} aria-labelledby={`${uid}t${index}`} className="ws-card" data-tone={index % 4}>
        <div className="ws-side"><div key={p.slug} className="ws-copy works-panel">
          <p className="ws-kind">{p.kind}</p>
          <h3 className="ws-title"><i aria-hidden>/</i>{p.title}</h3>
          <p className="ws-text">{p.blurb ?? p.description}</p>
          <div className="ws-foot">
            <p className="ws-fact"><b>{p.proof.lead}</b>{p.proof.rest}</p>
            <Pill variant="solid" href={p.href} transitionTypes={["nav-forward"]} aria-label={`${ctaLabel}: ${p.title}`} className="ws-cta">{ctaLabel}<ArrowRight /></Pill>
          </div>
        </div></div>
        <Link href={p.href} transitionTypes={["nav-forward"]} aria-hidden tabIndex={-1} className="ws-stage">
          <WorksLayers projects={projects} index={index} prev={prev} />
        </Link>
      </div>
      <div role="tablist" aria-label="Selected works" onKeyDown={onKeyDown} className="ws-tabs">
        {projects.map((pr, i) => {
          const on = i === index;
          return (
            <button key={pr.slug} id={`${uid}t${i}`} type="button" role="tab" aria-selected={on} aria-controls={`${uid}p`} tabIndex={on ? 0 : -1} onClick={() => select(i)} {...hoverProps(i)} className="ws-tab">
              {on && <span aria-hidden data-run={auto} onAnimationEnd={next} className="works-progress ws-progress" />}
              <span className="ws-thumb"><Image src={pr.media.type === "video" ? pr.media.poster : pr.media.src} alt="" fill sizes="80px" className="object-cover" /></span>
              <span className="ws-name">{pr.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
