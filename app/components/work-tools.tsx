"use client";

import { Reveal } from "@/app/components/motion/reveal";
import { ArrowRight } from "@/app/components/project-summary";
import { workTools } from "@/app/lib/work-tools";

/** Compact grid of the smaller tools built at work. Sits under the featured case studies. */
export function WorkTools() {
  return (
    <section aria-labelledby="work-tools-title" className="py-16 lg:py-24">
      <Reveal>
        <p className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
          Also built at AYK Energy
        </p>
        <h3
          id="work-tools-title"
          className="mt-3 max-w-2xl text-2xl font-medium text-title sm:text-3xl"
        >
          Tools for design, quality and sales teams
        </h3>
        <p className="mt-4 max-w-2xl leading-relaxed text-body">
          Smaller tools I built for engineering, quality and sales colleagues,
          each taking over a manual or spreadsheet step. Described at summary
          level only.
        </p>
      </Reveal>
      <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {workTools.map((tool, i) => (
          <Reveal
            as="li"
            key={tool.title}
            delay={0.05 * i}
            className="group relative flex h-full flex-col border border-line bg-bg-light/50 p-6 transition-colors duration-300 hover:border-primary/50"
          >
            <span
              aria-hidden
              className="absolute top-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-primary transition-transform duration-500 ease-fastout group-hover:scale-x-100"
            />
            <p className="mb-4 font-mono text-[11px] tracking-[0.15em] text-muted uppercase">
              {tool.area}
            </p>
            <h4 className="mb-3 text-lg font-medium text-title sm:text-xl">
              {tool.title}
            </h4>
            <p className="mb-5 flex-1 text-sm leading-relaxed text-body">
              {tool.summary}
            </p>
            <p className="font-mono text-[11px] text-muted">
              {tool.stack.join(" · ")}
            </p>
            {tool.liveUrl && (
              <a
                href={tool.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link tap-target mt-4 inline-flex items-center gap-2 self-start text-sm font-medium text-primary"
              >
                Open live
                <ArrowRight className="transition-transform duration-300 group-hover/link:translate-x-1" />
              </a>
            )}
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
