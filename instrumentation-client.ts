import posthog from "posthog-js";

/**
 * Analytics (PostHog). Runs only on the live site, so local dev and Vercel previews stay out of the numbers.
 * - No cookies or browser storage (`persistence: "memory"`), so no consent banner is needed. Trade-off: a visitor who
 *   comes back later counts as a new visitor; navigation within one visit is tracked as one person.
 * - Page views (including client-side route changes), clicks via autocapture, scroll depth and heatmaps.
 * - Respects Do Not Track.
 * - Named `link_click` events for the clicks worth comparing: case studies, case-study tabs, contact links, back to top.
 * - Owner opt-out: open likita.dev/?notrack once on a device and that browser is ignored from then on.
 *   likita.dev/?track turns tracking back on. The flag is the only thing stored, and only for the owner.
 */
const LIVE = typeof window !== "undefined" && /(^|\.)likita\.dev$/.test(window.location.hostname);
const OPT_OUT_KEY = "likita-notrack";

function ownerOptedOut(): boolean {
  try {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    if (params.has("notrack") || params.has("track")) {
      if (params.has("notrack")) localStorage.setItem(OPT_OUT_KEY, "1");
      else localStorage.removeItem(OPT_OUT_KEY);
      params.delete("notrack");
      params.delete("track");
      history.replaceState(history.state, "", url.pathname + (params.size ? `?${params}` : "") + url.hash);
    }
    return localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

if (LIVE && !ownerOptedOut()) {
  try {
    posthog.init("phc_xKjXuPbE6jQxQQNDq9kjrFzSyoRSrmDjwQbEuqo9WSmP", {
      api_host: "https://us.i.posthog.com",
      defaults: "2026-08-30",
      persistence: "memory",
      respect_dnt: true,
      person_profiles: "identified_only",
      capture_pageview: "history_change",
      capture_pageleave: true,
      enable_heatmaps: true,
    });

    const area = (el: Element) =>
      el.closest(".cs-tabs") ? "case tabs" : el.closest("footer") ? "footer" : el.closest("nav, header") ? "nav" : el.closest("#contact") ? "contact" : "page";

    document.addEventListener(
      "click",
      (e) => {
        const el = (e.target as Element | null)?.closest?.("a[href], button.btt");
        if (!el) return;
        const href = el.getAttribute("href") ?? "#top";
        const label = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
        const interesting = /^\/works\/|^mailto:|^https?:/.test(href) || el.matches("button.btt") || !!el.closest(".cs-tabs");
        if (interesting) posthog.capture("link_click", { label, href, area: area(el), page: window.location.pathname });
      },
      { capture: true, passive: true },
    );
  } catch {
    /* analytics must never break the site */
  }
}
