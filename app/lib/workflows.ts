/**
 * Workflow diagrams for the case studies (drawn by WorkflowDiagram).
 * Coordinates are in a 1000-wide SVG viewBox. Copy is sanitized and only
 * restates what each case study already says.
 *
 * - nodes: cards. `tag` is a small mono label above the title.
 * - links: static connector polylines.
 * - routes: paths the glowing pulse travels. Each segment ends at a node,
 *   which lights up on arrival. Routes run in parallel, offset by `delay`.
 * - steps: reading order, used for the phone layout and the screen-reader label.
 */
export type Pt = [number, number];

export type WorkflowNode = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  tag?: string;
  kind?: "input" | "step" | "output";
  bars?: number[];
};

export type Workflow = {
  caption: string;
  height: number;
  nodes: WorkflowNode[];
  links: Pt[][];
  boxes?: { x: number; y: number; w: number; h: number; label: string }[];
  labels?: {
    x: number;
    y: number;
    text: string;
    anchor?: "start" | "middle" | "end";
  }[];
  routes: { delay: number; segs: { pts: Pt[]; to: string }[] }[];
  steps: string[];
};

export const workflows: Record<string, Workflow> = {
  bom: {
    caption:
      "BOM workbooks are normalized into one controlled record and compared revision by revision. Part requests and change requests join the same approval queue, and approved changes go to ERP.",
    height: 400,
    nodes: [
      {
        id: "bom",
        x: 20,
        y: 30,
        w: 190,
        h: 70,
        tag: "XLSX",
        title: "Engineering BOMs",
        sub: "Excel workbooks",
        kind: "input",
      },
      {
        id: "req",
        x: 20,
        y: 150,
        w: 190,
        h: 70,
        tag: "Request",
        title: "New part number",
        sub: "with part photos",
        kind: "input",
      },
      {
        id: "ecr",
        x: 20,
        y: 270,
        w: 190,
        h: 70,
        tag: "Request",
        title: "ECR / modification",
        sub: "change to a part",
        kind: "input",
      },
      {
        id: "norm",
        x: 260,
        y: 30,
        w: 200,
        h: 70,
        title: "Normalize & import",
        sub: "Python governance rules",
      },
      {
        id: "rec",
        x: 510,
        y: 30,
        w: 210,
        h: 70,
        tag: "SQLite",
        title: "Controlled record",
        sub: "item master · BOMs · ECNs",
      },
      {
        id: "diff",
        x: 770,
        y: 30,
        w: 210,
        h: 70,
        title: "Diff & where-used",
        sub: "impact before approval",
      },
      {
        id: "appr",
        x: 510,
        y: 190,
        w: 210,
        h: 70,
        title: "Review & approve",
        sub: "one by one or in batches",
      },
      {
        id: "erp",
        x: 510,
        y: 320,
        w: 470,
        h: 64,
        tag: "Output",
        title: "ERP handoff",
        sub: "approved revisions and ECNs reach purchasing",
        kind: "output",
      },
    ],
    links: [
      [
        [210, 65],
        [260, 65],
      ],
      [
        [460, 65],
        [510, 65],
      ],
      [
        [720, 65],
        [770, 65],
      ],
      [
        [875, 100],
        [875, 225],
        [720, 225],
      ],
      [
        [210, 185],
        [240, 185],
        [240, 225],
        [510, 225],
      ],
      [
        [210, 305],
        [240, 305],
        [240, 225],
      ],
      [
        [615, 260],
        [615, 320],
      ],
    ],
    labels: [{ x: 627, y: 296, text: "snapshot kept for audit and rollback" }],
    routes: [
      {
        delay: 0,
        segs: [
          { pts: [[210, 65]], to: "bom" },
          {
            pts: [
              [210, 65],
              [260, 65],
            ],
            to: "norm",
          },
          {
            pts: [
              [460, 65],
              [510, 65],
            ],
            to: "rec",
          },
          {
            pts: [
              [720, 65],
              [770, 65],
            ],
            to: "diff",
          },
          {
            pts: [
              [875, 100],
              [875, 225],
              [720, 225],
            ],
            to: "appr",
          },
          {
            pts: [
              [615, 260],
              [615, 320],
            ],
            to: "erp",
          },
        ],
      },
      {
        delay: 1.4,
        segs: [
          { pts: [[210, 185]], to: "req" },
          {
            pts: [
              [210, 185],
              [240, 185],
              [240, 225],
              [510, 225],
            ],
            to: "appr",
          },
        ],
      },
      {
        delay: 2.4,
        segs: [
          { pts: [[210, 305]], to: "ecr" },
          {
            pts: [
              [210, 305],
              [240, 305],
              [240, 225],
              [510, 225],
            ],
            to: "appr",
          },
        ],
      },
    ],
    steps: ["bom", "req", "ecr", "norm", "rec", "diff", "appr", "erp"],
  },

  analytics: {
    caption:
      "Cell telemetry is normalized, compared against an adaptive baseline, and passed through confidence thresholds, so operating shifts are separated from real anomalies before an engineer reviews them.",
    height: 390,
    nodes: [
      {
        id: "tel",
        x: 20,
        y: 30,
        w: 190,
        h: 70,
        tag: "BMS",
        title: "Fleet telemetry",
        sub: "V · I · T per cell",
        kind: "input",
      },
      {
        id: "norm",
        x: 260,
        y: 30,
        w: 200,
        h: 70,
        title: "Clean & normalize",
        sub: "by cycle and temperature",
      },
      {
        id: "base",
        x: 510,
        y: 30,
        w: 210,
        h: 70,
        title: "Adaptive baseline",
        sub: "healthy-string reference",
      },
      {
        id: "thr",
        x: 770,
        y: 30,
        w: 210,
        h: 70,
        title: "Confidence thresholds",
        sub: "explainable cut-offs",
      },
      {
        id: "shift",
        x: 510,
        y: 180,
        w: 210,
        h: 64,
        title: "Operating shift",
        sub: "load or temperature",
      },
      {
        id: "anom",
        x: 770,
        y: 180,
        w: 210,
        h: 64,
        title: "Anomaly flagged",
        sub: "cell or string deviates",
      },
      {
        id: "review",
        x: 510,
        y: 300,
        w: 470,
        h: 70,
        tag: "Output",
        title: "Engineering review",
        sub: "traced from raw values to the decision",
        kind: "output",
        bars: [0.35, 0.5, 0.42, 0.95, 0.4],
      },
    ],
    links: [
      [
        [210, 65],
        [260, 65],
      ],
      [
        [460, 65],
        [510, 65],
      ],
      [
        [720, 65],
        [770, 65],
      ],
      [
        [875, 100],
        [875, 180],
      ],
      [
        [875, 140],
        [615, 140],
        [615, 180],
      ],
      [
        [875, 244],
        [875, 300],
      ],
      [
        [615, 244],
        [615, 300],
      ],
    ],
    labels: [{ x: 627, y: 272, text: "logged, not escalated" }],
    routes: [
      {
        delay: 0,
        segs: [
          { pts: [[210, 65]], to: "tel" },
          {
            pts: [
              [210, 65],
              [260, 65],
            ],
            to: "norm",
          },
          {
            pts: [
              [460, 65],
              [510, 65],
            ],
            to: "base",
          },
          {
            pts: [
              [720, 65],
              [770, 65],
            ],
            to: "thr",
          },
          {
            pts: [
              [875, 100],
              [875, 180],
            ],
            to: "anom",
          },
          {
            pts: [
              [875, 244],
              [875, 300],
            ],
            to: "review",
          },
        ],
      },
      {
        delay: 3.1,
        segs: [
          {
            pts: [
              [875, 140],
              [615, 140],
              [615, 180],
            ],
            to: "shift",
          },
        ],
      },
    ],
    steps: ["tel", "norm", "base", "thr", "shift", "anom", "review"],
  },

  soh: {
    caption:
      "A project folder of string logs runs as one batch: channels are detected, test windows found, charge integrated, voltages mapped to SOC, temperature corrected, and the customer report written.",
    height: 400,
    nodes: [
      {
        id: "logs",
        x: 20,
        y: 25,
        w: 190,
        h: 80,
        tag: "CSV · XLSX",
        title: "String logs",
        sub: "one project folder",
        kind: "input",
      },
      {
        id: "chan",
        x: 260,
        y: 30,
        w: 200,
        h: 70,
        title: "Channel detection",
        sub: "time, I, cell V, T",
      },
      {
        id: "win",
        x: 510,
        y: 30,
        w: 210,
        h: 70,
        title: "Test windows",
        sub: "capacity + C-rate, auto",
      },
      {
        id: "cc",
        x: 770,
        y: 30,
        w: 210,
        h: 70,
        title: "Coulomb counting",
        sub: "∫ I dt → Ah",
      },
      {
        id: "ocv",
        x: 770,
        y: 170,
        w: 210,
        h: 70,
        title: "OCV–SOC lookup",
        sub: "matched to the C-rate",
      },
      {
        id: "temp",
        x: 510,
        y: 170,
        w: 210,
        h: 70,
        title: "Temperature correction",
        sub: "before and after",
      },
      {
        id: "soh",
        x: 260,
        y: 170,
        w: 200,
        h: 70,
        title: "SOH per cell",
        sub: "capacity ÷ rated",
      },
      {
        id: "rep",
        x: 260,
        y: 305,
        w: 720,
        h: 70,
        tag: "Output",
        title: "Customer report",
        sub: "cell → module → string, Word template",
        kind: "output",
        bars: [0.9, 0.82, 0.95, 0.78, 0.88, 0.92],
      },
    ],
    links: [
      [
        [210, 65],
        [260, 65],
      ],
      [
        [460, 65],
        [510, 65],
      ],
      [
        [720, 65],
        [770, 65],
      ],
      [
        [875, 100],
        [875, 170],
      ],
      [
        [770, 205],
        [720, 205],
      ],
      [
        [510, 205],
        [460, 205],
      ],
      [
        [360, 240],
        [360, 305],
      ],
    ],
    labels: [
      {
        x: 615,
        y: 128,
        text: "windows can still be picked by hand",
        anchor: "middle",
      },
    ],
    routes: [
      {
        delay: 0,
        segs: [
          { pts: [[210, 65]], to: "logs" },
          {
            pts: [
              [210, 65],
              [260, 65],
            ],
            to: "chan",
          },
          {
            pts: [
              [460, 65],
              [510, 65],
            ],
            to: "win",
          },
          {
            pts: [
              [720, 65],
              [770, 65],
            ],
            to: "cc",
          },
          {
            pts: [
              [875, 100],
              [875, 170],
            ],
            to: "ocv",
          },
          {
            pts: [
              [770, 205],
              [720, 205],
            ],
            to: "temp",
          },
          {
            pts: [
              [510, 205],
              [460, 205],
            ],
            to: "soh",
          },
          {
            pts: [
              [360, 240],
              [360, 305],
            ],
            to: "rep",
          },
        ],
      },
    ],
    steps: ["logs", "chan", "win", "cc", "ocv", "temp", "soh", "rep"],
  },

  assistant: {
    caption:
      "A question and a sanitized document index meet in local retrieval. A local model drafts the answer with its sources, and the engineer checks it against them. Nothing leaves the machine.",
    height: 380,
    nodes: [
      {
        id: "q",
        x: 20,
        y: 40,
        w: 190,
        h: 70,
        tag: "Query",
        title: "Engineer's question",
        sub: "in plain language",
        kind: "input",
      },
      {
        id: "docs",
        x: 20,
        y: 190,
        w: 190,
        h: 70,
        tag: "Index",
        title: "Sanitized documents",
        sub: "chunked and embedded",
        kind: "input",
      },
      {
        id: "ret",
        x: 270,
        y: 105,
        w: 210,
        h: 70,
        title: "Local retrieval",
        sub: "vector search, top passages",
      },
      {
        id: "llm",
        x: 540,
        y: 105,
        w: 200,
        h: 70,
        title: "Local LLM",
        sub: "Ollama, on-premises",
      },
      {
        id: "ans",
        x: 800,
        y: 105,
        w: 180,
        h: 70,
        title: "Answer + sources",
        sub: "cited passages",
      },
      {
        id: "ver",
        x: 540,
        y: 290,
        w: 440,
        h: 70,
        tag: "Output",
        title: "Engineer verifies",
        sub: "checks the answer against its sources",
        kind: "output",
      },
    ],
    boxes: [
      {
        x: 250,
        y: 80,
        w: 745,
        h: 135,
        label: "runs fully local · no cloud API",
      },
    ],
    links: [
      [
        [210, 75],
        [240, 75],
        [240, 140],
        [270, 140],
      ],
      [
        [210, 225],
        [240, 225],
        [240, 140],
      ],
      [
        [480, 140],
        [540, 140],
      ],
      [
        [740, 140],
        [800, 140],
      ],
      [
        [890, 175],
        [890, 290],
      ],
    ],
    routes: [
      {
        delay: 0,
        segs: [
          { pts: [[210, 75]], to: "q" },
          {
            pts: [
              [210, 75],
              [240, 75],
              [240, 140],
              [270, 140],
            ],
            to: "ret",
          },
          {
            pts: [
              [480, 140],
              [540, 140],
            ],
            to: "llm",
          },
          {
            pts: [
              [740, 140],
              [800, 140],
            ],
            to: "ans",
          },
          {
            pts: [
              [890, 175],
              [890, 290],
            ],
            to: "ver",
          },
        ],
      },
      {
        delay: 0.25,
        segs: [
          { pts: [[210, 225]], to: "docs" },
          {
            pts: [
              [210, 225],
              [240, 225],
              [240, 140],
              [270, 140],
            ],
            to: "ret",
          },
        ],
      },
    ],
    steps: ["q", "docs", "ret", "llm", "ans", "ver"],
  },

  optics: {
    caption:
      "Ultrasound-guided laser measurements feed two acquisitions, time-resolved spectroscopy and diffuse correlation spectroscopy. Photon transport models turn them into tissue parameters for analysis in MATLAB and R.",
    height: 360,
    nodes: [
      {
        id: "probe",
        x: 20,
        y: 60,
        w: 190,
        h: 80,
        tag: "Probe",
        title: "Laser + ultrasound",
        sub: "ultrasound-guided",
        kind: "input",
      },
      {
        id: "trs",
        x: 270,
        y: 30,
        w: 200,
        h: 64,
        title: "TRS acquisition",
        sub: "time-resolved photons",
      },
      {
        id: "dcs",
        x: 270,
        y: 130,
        w: 200,
        h: 64,
        title: "DCS acquisition",
        sub: "speckle correlations",
      },
      {
        id: "model",
        x: 530,
        y: 77,
        w: 210,
        h: 70,
        title: "Photon transport model",
        sub: "diffusion fitting",
      },
      {
        id: "par",
        x: 790,
        y: 77,
        w: 190,
        h: 70,
        title: "Tissue parameters",
        sub: "optical + blood flow",
      },
      {
        id: "out",
        x: 530,
        y: 265,
        w: 450,
        h: 70,
        tag: "Output",
        title: "Analysis workflows",
        sub: "MATLAB & R, multi-dimensional data",
        kind: "output",
      },
    ],
    links: [
      [
        [210, 100],
        [240, 100],
        [240, 62],
        [270, 62],
      ],
      [
        [240, 100],
        [240, 162],
        [270, 162],
      ],
      [
        [470, 62],
        [500, 62],
        [500, 112],
        [530, 112],
      ],
      [
        [470, 162],
        [500, 162],
        [500, 112],
      ],
      [
        [740, 112],
        [790, 112],
      ],
      [
        [885, 147],
        [885, 265],
      ],
    ],
    routes: [
      {
        delay: 0,
        segs: [
          { pts: [[210, 100]], to: "probe" },
          {
            pts: [
              [210, 100],
              [240, 100],
              [240, 62],
              [270, 62],
            ],
            to: "trs",
          },
          {
            pts: [
              [470, 62],
              [500, 62],
              [500, 112],
              [530, 112],
            ],
            to: "model",
          },
          {
            pts: [
              [740, 112],
              [790, 112],
            ],
            to: "par",
          },
          {
            pts: [
              [885, 147],
              [885, 265],
            ],
            to: "out",
          },
        ],
      },
      {
        delay: 0,
        segs: [
          { pts: [[210, 100]], to: "probe" },
          {
            pts: [
              [210, 100],
              [240, 100],
              [240, 162],
              [270, 162],
            ],
            to: "dcs",
          },
          {
            pts: [
              [470, 162],
              [500, 162],
              [500, 112],
              [530, 112],
            ],
            to: "model",
          },
        ],
      },
    ],
    steps: ["probe", "trs", "dcs", "model", "par", "out"],
  },
};
