import type { NextConfig } from "next";

/** Addresses from the old portfolio that may still be linked from CVs, applications or search results. */
const oldPages: [string, string][] = [
  ["/index.html", "/"],
  ["/about.html", "/about"],
  ["/contact.html", "/contact"],
  ["/works.html", "/works"],
  ["/work.html", "/works"],
  ["/projects.html", "/works"],
  // Case studies that are not on the new site go to the work list.
  ["/ronda.html", "/works"],
  ["/tripdoodler.html", "/works"],
  ["/activepieces.html", "/works"],
  ["/sitemap/index.xml", "/sitemap.xml"],
  ["/sitemap_index.xml", "/sitemap.xml"],
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 92] },
  redirects() {
    return oldPages.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
