/**
 * News feed. Entries live in news.json, the only file the weekly news agent
 * edits. The rules are in docs/NEWS_WEEKLY.md and enforced by
 * scripts/check-news.mjs, which runs before every build.
 */
import items from "@/app/lib/news.json";
import projects from "@/app/lib/news-projects.json";

export type NewsType = "feature" | "release" | "improvement" | "fix" | "article";

type NewsEntry = {
  id: string;
  date: string;
  project: keyof typeof projects;
  type: NewsType;
  title: string;
  summary: string;
  link?: string;
  sources?: string[];
  /** Work tools only: the day Dibya approved this exact wording. */
  approvedOn?: string;
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const newsItems = (items as NewsEntry[]).map((item) => ({
  ...item,
  projectName: projects[item.project].name,
  dateLabel: dateFormat.format(new Date(`${item.date}T00:00:00Z`)),
}));

export type NewsItem = (typeof newsItems)[number];
