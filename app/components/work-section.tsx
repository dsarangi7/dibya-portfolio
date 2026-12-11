"use client";

import { ProjectSummary } from "@/app/components/project-summary";
import { Shell, SectionHeading } from "@/app/components/section-shell";
import { SignalWalker } from "@/app/components/signal-walker";
import { HangoutStage } from "@/app/components/hangout-stage";
import { WorkTools } from "@/app/components/work-tools";
import { Fragment } from "react";
import { featuredProjects } from "@/app/lib/portfolio";

export function WorkSection() {
  return (
    <Shell id="work" className="pt-24 lg:pt-32">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 sm:gap-10">
        <SectionHeading
          index="01"
          label="Selected work"
          title="Signals, systems, tools"
          intro="Five case studies and six smaller tools, from battery telemetry to the research behind it. Company work is described at summary level only, with no internal data."
        />
        <div className="-mt-1 h-[150px] w-[68px] sm:h-[300px] sm:w-[150px] lg:-mt-6 lg:h-[340px] lg:w-[170px]">
          <SignalWalker />
        </div>
      </div>
      {featuredProjects.map((project, index) => (
        <Fragment key={project.link}>
          {/* Company tools, then the booking cat, sit between the AI assistant and the research case study. */}
          {project.link === "/projects/multimodal-spectroscopic-systems" && (
            <>
              <WorkTools />
              <HangoutStage />
            </>
          )}
          <ProjectSummary project={project} index={index} />
        </Fragment>
      ))}
    </Shell>
  );
}
