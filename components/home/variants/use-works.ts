"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotionSafe } from "@/lib/motion";

/** Shared selection + autoplay for the Selected Works variants. Autoplay stops for good after the first manual choice. */
export function useWorks(n: number) {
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
    /** Mouse hover selects after a short intent delay, as the live section does. */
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

/** Short type label + one proof line per project. Every fact comes from that project's own case study. */
export const EXTRA: Record<string, { kind: string; lead: string; rest: string }> = {
  clientlens: { kind: "AI feature", lead: "41% fewer", rest: "incorrectly targeted promotions" },
  northstar: { kind: "Prototype", lead: "7 flows, 3 roles", rest: "and 10 designed failure scenarios" },
  clientzone: { kind: "Client portal", lead: "One portal template", rest: "for dashboard, accounts and wallet" },
  "crm-agent": { kind: "AI assistant", lead: "74 s → 19 s", rest: "to tag a lead" },
};
