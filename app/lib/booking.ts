/**
 * Booking settings for the /book page.
 *
 * Payments and confirmed bookings run through Cal.com. To go live:
 * 1. Create a Cal.com account and connect Stripe (Apps → Stripe).
 * 2. Create two event types with the slugs below, set their prices and lengths.
 * 3. Put your Cal.com username in `calUsername`.
 * Until then, the page sends a booking request by email instead.
 */
export const booking = {
  calUsername: "", // e.g. "dibya" → https://cal.com/dibya
  email: "dsarangi7@gmail.com",
  /** Your working hours, in your own timezone. Visitors see them converted to theirs. */
  hostTimeZone: "Europe/Madrid",
  workDays: [1, 2, 3, 4, 5], // Mon–Fri (0 = Sunday)
  startHour: 9,
  endHour: 18,
  /** How far ahead people can book, in days. Bookings need at least `noticeHours` notice. */
  horizonDays: 60,
  noticeHours: 24,
};

export type Offering = {
  id: "consulting" | "mentoring";
  calSlug: string;
  title: string;
  price: number;
  minutes: number;
  summary: string;
  points: string[];
  showcase?: { name: string; note: string; href?: string }[];
};

export const offerings: Offering[] = [
  {
    id: "consulting",
    calSlug: "saas-consulting",
    title: "SaaS for battery & energy providers",
    price: 300,
    minutes: 60,
    summary:
      "A working session for battery and energy companies that want software around their data: analytics, health reporting, engineering workflows, and AI tools engineers actually adopt.",
    points: [
      "Scope a SaaS or internal tool from your real workflow",
      "Battery analytics, SOH / SOC methods, and automated reporting",
      "Architecture, stack, and a build plan you can act on",
    ],
    showcase: [
      {
        name: "WireFlow",
        note: "Battery rack wiring diagrams drawn from AutoCAD DXF. Built at AYK Energy.",
        href: "https://dsarangi7.github.io/WireFlow/",
      },
      {
        name: "Wirelens",
        note: "Interactive 3D wiring guides for battery racks. Built at AYK Energy.",
        href: "https://dsarangi7.github.io/Wirelens/",
      },
      { name: "SOH Calculator", note: "A week of manual analysis down to minutes.", href: "/projects/soh-calculator" },
      { name: "BOM Engineering Workspace", note: "Excel to one governed BOM and ECN platform.", href: "/projects/bom-engineering-workspace" },
    ],
  },
  {
    id: "mentoring",
    calSlug: "mentoring",
    title: "PhD to industry: career transition session",
    price: 49,
    minutes: 45,
    summary:
      "For PhD students and researchers thinking about industry. I left a PhD in photonics before finishing and moved into battery R&D, so we can talk honestly about whether to move, when, and how.",
    points: [
      "What industry R&D is really like, and how it differs from academia",
      "Turning your academic CV into an industry CV",
      "A GitHub profile and projects that show you can do the job",
    ],
  },
];
