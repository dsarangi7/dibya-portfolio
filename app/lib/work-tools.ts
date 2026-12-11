/**
 * Smaller tools I built at AYK Energy, shown as a compact grid in the Work
 * section. Copy is sanitized: no document numbers, technote codes, customer or
 * vessel names, or internal metrics. Only WireFlow and Wirelens have approved
 * public links; the rest are described at summary level with generic names.
 */
export type WorkTool = {
  title: string;
  area: string;
  summary: string;
  stack: string[];
  liveUrl?: string;
};

export const workTools: WorkTool[] = [
  {
    title: "WireFlow",
    area: "Electrical design automation",
    summary:
      "Draws battery rack wiring sheets and electrical diagrams straight from the AutoCAD DXF. Teach each part once, number modules with a click, and cables route through the trays with no power-cable crossings. Exports production-ready PDF sheets.",
    stack: ["JavaScript", "DXF", "PDF"],
    liveUrl: "https://dsarangi7.github.io/WireFlow/",
  },
  {
    title: "Wirelens",
    area: "Technician guidance",
    summary:
      "An interactive 3D wiring guide for battery racks, built from SolidWorks models. Pick a cable and follow its route step by step, exactly as the wiring technical notes describe it.",
    stack: ["Three.js", "JavaScript", "STEP models"],
    liveUrl: "https://dsarangi7.github.io/Wirelens/",
  },
  {
    title: "Battery rack configurator",
    area: "CAD automation",
    summary:
      "Set rows, columns and box positions in the browser, check for clashes, and generate the SolidWorks assembly, kit BOM and equation files. The rules come from the rack master model and tests check them against SolidWorks. Runs fully offline.",
    stack: ["Python", "React", "SolidWorks"],
  },
  {
    title: "Drawing-to-inspection checker",
    area: "Quality",
    summary:
      "Reads engineering drawing PDFs with local OCR, finds dimensions and key characteristics, applies tolerance rules (including GB/T 1804) and exports an incoming-inspection list ready to import into MES. Inspectors review and approve each list.",
    stack: ["Python", "OCR", "MES export"],
  },
  {
    title: "Pre-sales BESS sizing tool",
    area: "Sales engineering",
    summary:
      "Replaced the pre-sales Excel sizing workbook with a tested web app: system sizing, voltage calculations, cycle modelling and 20-year SOH degradation, ending in proposal-ready specs. Used by engineers in several regions.",
    stack: ["TypeScript", "Unit tests"],
  },
  {
    title: "Application engineering copilot",
    area: "Engineering AI",
    summary:
      "An AI copilot that helps application engineers answer customer technical questions quickly, grounded in the company's technical notes and FAQs.",
    stack: ["Python", "LLM"],
  },
];
