/**
 * Software used across the portfolio projects. Bubble size follows how many
 * projects use a tool. Only tools named in the case studies, lab cards, or
 * docs/references are listed.
 */
export type StackGroup = "web" | "data" | "ai" | "infra";

export const stackGroups: { id: StackGroup; label: string }[] = [
  { id: "web", label: "Web & apps" },
  { id: "data", label: "Data, science & CAD" },
  { id: "ai", label: "AI & ML" },
  { id: "infra", label: "Infra & delivery" },
];

export type StackItem = { name: string; group: StackGroup; projects: string[] };

const P = {
  bom: "BOM Engineering Workspace",
  soh: "SOH Calculator",
  rag: "AI Engineering Assistant",
  analytics: "Battery Analytics",
  fleet: "Fleet Battery Intelligence",
  soc: "SOC Modelling",
  echo: "Echo",
  dio: "DIO",
  pomodoro: "Pomodoro Float",
  yunshang: "Yunshang AI site",
  calc: "Calculator sites",
  icfo: "ICFO research",
  site: "This portfolio",
  wireflow: "WireFlow",
  wirelens: "Wirelens",
  rack: "Rack configurator",
  qc: "Drawing inspection checker",
  sizing: "BESS sizing tool",
  copilot: "Engineering copilot",
};

export const stack: StackItem[] = [
  { name: "Python", group: "data", projects: [P.soh, P.bom, P.rag, P.rack, P.qc, P.copilot, P.fleet, P.soc, P.analytics, P.yunshang] },
  { name: "TypeScript", group: "web", projects: [P.soh, P.bom, P.sizing, P.echo, P.site] },
  { name: "Next.js", group: "web", projects: [P.soh, P.bom, P.site] },
  { name: "React", group: "web", projects: [P.soh, P.bom, P.rack, P.site] },
  { name: "MATLAB", group: "data", projects: [P.soc, P.analytics, P.icfo] },
  { name: "JavaScript", group: "web", projects: [P.wireflow, P.wirelens, P.dio, P.pomodoro, P.yunshang] },
  { name: "pandas", group: "data", projects: [P.soh, P.fleet] },
  { name: "NumPy", group: "data", projects: [P.soh, P.soc] },
  { name: "SQLite", group: "data", projects: [P.bom, P.fleet] },
  { name: "Tailwind CSS", group: "web", projects: [P.soh, P.site] },
  { name: "GitHub Actions", group: "infra", projects: [P.fleet, P.site] },
  { name: "Vercel", group: "infra", projects: [P.site, P.calc] },
  { name: "Node.js", group: "web", projects: [P.bom] },
  { name: "FastAPI", group: "data", projects: [P.soh] },
  { name: "SciPy", group: "data", projects: [P.soh] },
  { name: "Plotly", group: "data", projects: [P.soh] },
  { name: "Matplotlib", group: "data", projects: [P.soh] },
  { name: "python-docx", group: "data", projects: [P.soh] },
  { name: "Simulink", group: "data", projects: [P.soc] },
  { name: "R", group: "data", projects: [P.icfo] },
  { name: "Ollama", group: "ai", projects: [P.rag] },
  { name: "FAISS", group: "ai", projects: [P.rag] },
  { name: "Streamlit", group: "ai", projects: [P.rag] },
  { name: "Whisper", group: "ai", projects: [P.echo] },
  { name: "Transformers.js", group: "ai", projects: [P.echo] },
  { name: "ONNX", group: "ai", projects: [P.echo] },
  { name: "Three.js", group: "web", projects: [P.wirelens, P.site] },
  { name: "Framer Motion", group: "web", projects: [P.site] },
  { name: "Astro", group: "web", projects: [P.calc] },
  { name: "Electron", group: "web", projects: [P.pomodoro] },
  { name: "Docker", group: "infra", projects: [P.fleet] },
  { name: "Windows Server", group: "infra", projects: [P.soh] },
  { name: "SolidWorks", group: "data", projects: [P.rack, P.wirelens] },
  { name: "AutoCAD DXF", group: "data", projects: [P.wireflow] },
  { name: "OCR", group: "ai", projects: [P.qc] },
  { name: "Web Workers", group: "web", projects: [P.site, P.echo] },
];
