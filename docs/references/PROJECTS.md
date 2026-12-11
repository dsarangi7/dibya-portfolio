# Projects

## Battery Analytics & Intelligent Diagnostics
Type: Sanitized industrial project
Public description:
Public-safe battery analytics and diagnostics workflow for marine lithium-ion systems, focused on telemetry interpretation, parameter estimation, anomaly detection, and engineering review.

Tech:
MATLAB, Python, telemetry analytics, statistical diagnostics, validation workflows.

Safe portfolio angle:
Show sanitized architecture, diagnostic thinking, and workflow value. Do not show private datasets, exact internal metrics, customer details, or proprietary company data.

## AI Engineering Assistant
Type: Sanitized industrial project
Public description:
Offline RAG-based engineering workflow intelligence assistant for internal technical knowledge.

Tech:
Python, Streamlit, Ollama, FAISS/Chroma, local LLM.

Safe portfolio angle:
Show sanitized architecture, retrieval constraints, engineering knowledge workflow, and future roadmap. Do not show private documents or company data.

## BOM/ECN Engineering Workspace (public label: BOM, Part Number & ECN Platform)
Type: Sanitized industrial project
Public description:
Production workspace that moved the R&D engineering team from spreadsheets to one controlled record for BOMs, the item master, and engineering change notices. BOM comparisons and where-used analysis support revision review. Linking approved changes to ERP workflows helps procurement avoid part and revision mismatches.

Adoption figures (public, rounded): rollout milestone of about 1,000 governed approvals in the first 16 weeks (21 July–10 November 2026); separately, nearly 1,400 new part-number applications decided by December 2026 (almost all approved, a handful rejected). Do not add the two figures together, and do not publish the internal UI screenshot.

Tech:
Next.js, SQLite, Python backend utilities, API routes, role-based workflows.

Safe portfolio angle:
Show sanitized system architecture, workflow diagram, and product thinking.

## Battery Anomaly Dashboard
Type: Sanitized industrial project
Public description:
Interactive dashboard for battery cell voltage anomaly detection and visualization.

Tech:
Python/MATLAB/data analytics/dashboard logic.

Safe portfolio angle:
Show synthetic example visuals only.

## Smaller tools built at AYK (Work section grid)
Type: Sanitized industrial projects. Shown in `app/lib/work-tools.ts`.
Public names: only WireFlow and Wirelens (AYK-approved public links). The others use generic names.

- WireFlow: battery rack wiring sheets and electrical diagrams from AutoCAD DXF, automatic tray routing with no power-cable crossings, PDF export. JavaScript.
- Wirelens: interactive 3D wiring guide for battery racks built from SolidWorks models; step-by-step cable routes per the wiring technical notes. Three.js.
- Battery rack configurator: browser UI for rows, columns and box positions, clash checks, generates SolidWorks assembly, kit BOM and equation files from rules derived from the rack master; tested against SolidWorks; offline. Python, React.
- Drawing-to-inspection checker: local OCR on drawing PDFs, finds dimensions and key characteristics, applies tolerance rules (GB/T 1804), exports an incoming-inspection list for MES; inspectors approve. Python.
- Pre-sales BESS sizing tool: replaced the pre-sales Excel sizing workbook; sizing, voltages, cycle modelling, 20-year SOH degradation, proposal-ready specs; used by engineers in several regions. TypeScript.
- Application engineering copilot: AI copilot that helps application engineers answer customer technical questions from technical notes and FAQs. Python, LLM. (Details still to confirm.)

Never publish: drawing or document numbers, technote codes, the number of vessel projects, ERP vendor names, or internal equation counts.

## Multimodal Spectroscopic Diagnostic Systems
Type: Research systems / optics instrumentation
Public description:
Research foundation project combining spectroscopy, fluorescence, and diffuse optical sensing for biomedical research workflows. Present as prior scientific work that strengthens current battery diagnostics and measurement thinking.

Tech:
Optical instrumentation, spectroscopy, signal processing, experimental diagnostics.

Safe portfolio angle:
Present the research system architecture, instrumentation design, and high-level diagnostics experience with public publications and external credibility links.

Publications & References:
* 2024 publication in Biomedical Optics Express: "Near-infrared diffuse optical characterization of human thyroid using ultrasound-guided hybrid time-domain and diffuse correlation spectroscopies." (DOI: 10.1364/BOE.538141)
* ScienceDirect citation: https://www.sciencedirect.com/science/article/abs/pii/S2468451123000417
* Public ICFO FLIGHT research reference: https://www.linkedin.com/posts/flightphd-flightphd-industrial-ugcPost-7224029255603507200-30Km/
