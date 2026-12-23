/**
 * Validates app/lib/news.json. Runs before every build (npm "prebuild"), so a
 * broken or unsafe entry stops the deploy instead of reaching the live site.
 * Usage: node scripts/check-news.mjs [path-to-news.json]
 */
import { readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const projects = read(new URL("../app/lib/news-projects.json", import.meta.url));
const items = read(process.argv[2] ?? new URL("../app/lib/news.json", import.meta.url));

const TYPES = ["feature", "release", "improvement", "fix", "article"];
const FIELDS = ["id", "date", "project", "type", "title", "summary", "link", "sources", "approvedOn"];
const MAX_PER_WEEK = 4;

/** Generic shapes of internal detail. Do not add real codes or names: this repo is public. */
const FORBIDDEN = [
  [/\b[A-Z]{1,6}-?\d{4,}\b/, "looks like a part, drawing or project number"],
  [/\bP\d{3,}\b/, "looks like a project number"],
  [/\bDWG\b/i, "mentions a drawing file"],
  [/\b\d{1,3}(\.\d{1,3}){3}\b/, "contains an IP address"],
  [/localhost|gitea|sharepoint|onedrive/i, "mentions internal infrastructure"],
  [/[A-Za-z]:\\|\\\\/, "contains a file path"],
  [/[\w.+-]+@[\w-]+\.\w+/, "contains an email address"],
  [/https?:|www\./i, "contains a URL (use the link field)"],
  [/[<>`*#[\]]/, "contains markup; use plain text"],
];

const errors = [];
const ids = new Set();
const perWeek = new Map();
const isDate = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);
const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

if (!Array.isArray(items)) {
  console.error("news.json must be an array");
  process.exit(1);
}

items.forEach((item, index) => {
  const fail = (message) => errors.push(`${item?.id ?? `item ${index}`}: ${message}`);
  if (!item || typeof item !== "object") return fail("must be an object");

  for (const key of Object.keys(item)) if (!FIELDS.includes(key)) fail(`unknown field "${key}"`);

  if (!isDate(item.date)) return fail("date must be a real YYYY-MM-DD date");
  if (item.date > tomorrow) fail("date is in the future");
  if (index > 0 && item.date > items[index - 1]?.date) fail("items must be newest first");

  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(item.id ?? "") || !item.id.startsWith(item.date))
    fail("id must be <date>-<short-slug>");
  if (ids.has(item.id)) fail("duplicate id");
  ids.add(item.id);

  if (!TYPES.includes(item.type)) fail(`type must be one of ${TYPES.join(", ")}`);

  for (const [key, min, max] of [["title", 10, 70], ["summary", 40, 260]]) {
    const text = item[key];
    if (typeof text !== "string") {
      fail(`${key} is missing`);
      continue;
    }
    if (text.length < min || text.length > max) fail(`${key} must be ${min} to ${max} characters`);
    for (const [pattern, why] of FORBIDDEN) if (pattern.test(text)) fail(`${key} ${why}`);
  }

  // Monday of the item's week.
  const day = new Date(item.date);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  const week = day.toISOString().slice(0, 10);
  perWeek.set(week, (perWeek.get(week) ?? 0) + 1);

  const project = Object.hasOwn(projects, item.project) ? projects[item.project] : null;
  if (!project) return fail(`project "${item.project}" is not in news-projects.json`);

  if (
    item.link !== undefined &&
    !project.links.some((link) =>
      link === "/" ? /^\/(?!\/)/.test(item.link) : item.link === link || item.link.startsWith(`${link.replace(/\/$/, "")}/`),
    )
  )
    fail("link is not one of this project's allowed links");

  if (project.kind === "work") {
    if (!isDate(item.approvedOn)) fail("work tool: needs approvedOn, the day Dibya approved the wording");
    if (item.sources) fail("work tool: do not list sources, they point at internal commit messages");
  } else {
    if (item.approvedOn !== undefined) fail("approvedOn is only for work tools");
    if (/\bAYK\b/i.test(`${item.title} ${item.summary}`)) fail("mentions the employer; use a work project entry");
    const valid =
      Array.isArray(item.sources) &&
      item.sources.length > 0 &&
      item.sources.every((source) => {
        const [repo, sha] = String(source).split("@");
        return project.repos.includes(repo) && /^[0-9a-f]{7,40}$/.test(sha ?? "");
      });
    if (!valid) fail("sources must list this project's commits as Repo@sha");
  }
});

for (const [week, count] of perWeek)
  if (count > MAX_PER_WEEK) errors.push(`week of ${week}: ${count} items, the limit is ${MAX_PER_WEEK}`);

if (errors.length) {
  console.error(`news.json has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`news.json OK: ${items.length} items`);
