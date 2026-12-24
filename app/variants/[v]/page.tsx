import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hero } from "@/components/home/hero";
import { About } from "@/components/home/about";
import { WorksA } from "@/components/home/variants/works-a";
import { WorksB } from "@/components/home/variants/works-b";
import "@/components/home/variants/works-variants.css";
import { ArrowRight } from "@/components/ui/icons";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

/** Review only (never merge to main): the homepage with a Selected Works variant swapped in. */
export const metadata: Metadata = { title: "Selected Works variants", robots: { index: false, follow: false } };
export const generateStaticParams = () => [{ v: "a" }, { v: "b" }];

export default async function VariantPage({ params }: { params: Promise<{ v: string }> }) {
  const { v } = await params;
  if (v !== "a" && v !== "b") notFound();
  const Works = v === "a" ? WorksA : WorksB;
  return (
    <main id="main">
      <Hero />
      <section id="selected-work" aria-labelledby="works-eyebrow" className="overflow-x-clip bg-raised">
        <div className="page-shell flex flex-col gap-8 py-14 md:gap-10 md:py-[72px]">
          <div className="flex items-center justify-between">
            <h2 id="works-eyebrow" className="t-eyebrow text-fg-muted">{site.works.eyebrow}</h2>
            <Link href="/works" transitionTypes={["nav-forward"]} className="group/all -my-2 inline-flex items-center gap-2 py-2 text-[14px] font-semibold text-fg transition-colors duration-200 hover:text-accent-soft">
              {site.works.all}
              <ArrowRight className="size-4 transition-transform duration-300 ease-out-quint group-hover/all:translate-x-0.5" />
            </Link>
          </div>
          <Works projects={projects} ctaLabel={site.works.cta} />
        </div>
      </section>
      <About />
    </main>
  );
}
