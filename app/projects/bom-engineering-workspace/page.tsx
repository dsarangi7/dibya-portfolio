import { WorkflowDiagram } from "@/app/components/workflow-diagram";
import { workflows } from "@/app/lib/workflows";
import ProjectDetailLayout from "@/app/components/project-detail-layout";
import type { Metadata } from "next";
import Image from "next/image";
import workspacePreview from "@/public/engineering-os-workspace.png";

const title = "BOM Engineering Workspace";
const description =
  "I built and rolled out a production platform that moved the entire R&D engineering team from Excel to one workspace for part lifecycles, bills of materials, and engineering changes.";

export const metadata: Metadata = {
  title: `${title} | Dibya Jyoti Sarangi`,
  description,
  alternates: {
    canonical: "/projects/bom-engineering-workspace",
  },
  openGraph: {
    type: "article",
    url: "/projects/bom-engineering-workspace",
    title: `${title} | Dibya Jyoti Sarangi`,
    description,
  },
};

const sections = [
  {
    title: "From spreadsheets to one controlled record",
    body: "Engineers had to reconcile separate spreadsheets to understand which part revision was current and which assemblies a change affected. I built a browser workspace that brings the bill of materials (BOM), item master, and engineering change notices (ECNs) together. Engineers can search for parts, compare BOMs, and submit or review changes from the same interface.",
  },
  {
    title: "BOM intelligence and part impact",
    body: "The workspace normalizes incoming Excel workbooks and generates structured differences between BOM revisions. Where-used queries walk the assembly tree so engineers can see which assemblies contain a part and assess the impact of a revision before approving it.",
  },
  {
    title: "Part-number applications",
    body: "Engineers apply for new part numbers and raise ECR and part modification requests in the same workspace, with part photos attached. Reviewers approve or reject applications one at a time or in batches. By December 2026 the team had decided nearly 1,400 new part-number applications this way, with only a handful rejected, instead of tracking requests by email and spreadsheet.",
  },
  {
    title: "Change control and the ERP handoff",
    body: "New part numbers, revision upgrades, and corrections go through approval workflows. Snapshots preserve the prior record for audit and rollback, and critical updates run in sequence to protect consistency. Linking approved revisions and their ECNs to the ERP workflow helps procurement and purchasing avoid ordering obsolete or mismatched parts.",
  },
  {
    title: "Production architecture",
    body: "A Next.js interface built with React and TypeScript runs on Node.js and calls a separate Python layer for governance rules. SQLite holds the authoritative records, derived indexes can be rebuilt, and Excel remains available for import and export. The Windows deployment supports database migrations and backups.",
  },
];

export default function BomEngineeringWorkspacePage() {
  return (
    <ProjectDetailLayout
      title={title}
      category="BOM, Part Number & ECN Platform"
      description={description}
      note="Rollout: a 30-engineer R&D team processed about 1,000 governed approvals in the first 16 weeks (21 July–10 November 2026). Adoption since: nearly 1,400 new part-number applications decided by December 2026."
    >
      <figure className="overflow-hidden border border-line bg-bg-light/50">
        <a href="https://engineering-operating-system-demo.vercel.app/" aria-label="Open the BOM workspace demo" className="block">
          <Image
            src={workspacePreview}
            alt="BOM workspace with item search, item master governance, and BOM conversion and comparison tools"
            className="h-auto w-full"
            sizes="(min-width: 1280px) 1152px, 100vw"
          />
        </a>
        <figcaption className="border-t border-line px-6 py-4 text-sm leading-6 text-body">
          Sanitized recreation of the workspace dashboard. Engineers can search the item master,
          compare BOMs, and roll up part quantities from the same workspace. Select the image to open the live demo.
        </figcaption>
      </figure>

      <WorkflowDiagram workflow={workflows.bom} />

      <div className="grid gap-6 lg:grid-cols-2">
        {sections.map((section) => (
          <section
            key={section.title}
            className="border border-line bg-bg-light/50 p-8 lg:[&:last-child:nth-child(odd)]:col-span-2"
          >
            <h2 className="text-2xl font-medium text-title">{section.title}</h2>
            <p className="mt-4 leading-8 text-body">{section.body}</p>
          </section>
        ))}
      </div>
    </ProjectDetailLayout>
  );
}
