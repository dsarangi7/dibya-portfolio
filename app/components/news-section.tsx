import { ArrowRight } from "@/app/components/project-summary";
import { Reveal } from "@/app/components/motion/reveal";
import { SectionHeading, Shell } from "@/app/components/section-shell";
import { newsItems, type NewsItem } from "@/app/lib/news";
import Link from "next/link";

const VISIBLE = 5;

function NewsRow({ item }: { item: NewsItem }) {
  const linkClass =
    "group/link tap-target mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary";
  const linkBody = (
    <>
      Take a look
      <span className="sr-only">: {item.title}</span>
      <ArrowRight className="transition-transform duration-300 group-hover/link:translate-x-1" />
    </>
  );
  return (
    <article
      data-news-id={item.id}
      className="grid gap-x-10 gap-y-3 border-t border-line py-8 md:grid-cols-[11rem_1fr]"
    >
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-xs md:flex-col">
        <time dateTime={item.date} className="text-title">
          {item.dateLabel}
        </time>
        <span className="tracking-[0.15em] text-primary uppercase">{item.type}</span>
      </div>
      <div className="min-w-0">
        <p className="font-mono text-xs text-muted">{item.projectName}</p>
        <h3 className="mt-2 text-xl font-medium text-title sm:text-2xl">{item.title}</h3>
        <p className="mt-3 max-w-2xl leading-relaxed text-body">{item.summary}</p>
        {item.link &&
          (item.link.startsWith("/") ? (
            <Link href={item.link} className={linkClass}>
              {linkBody}
            </Link>
          ) : (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {linkBody}
            </a>
          ))}
      </div>
    </article>
  );
}

/** Weekly updates. Content comes from app/lib/news.json (see docs/NEWS_WEEKLY.md). */
export function NewsSection() {
  const older = newsItems.slice(VISIBLE);
  return (
    <Shell id="news" className="py-24 lg:py-32">
      <SectionHeading
        index="03"
        label="News"
        title="What I shipped lately"
        intro="New features, releases and fixes from my projects, updated weekly when there is something worth telling."
      />
      <div className="border-b border-line">
        {newsItems.slice(0, VISIBLE).map((item, index) => (
          <Reveal key={item.id} delay={0.05 * index}>
            <NewsRow item={item} />
          </Reveal>
        ))}
        {older.length > 0 && (
          <details className="border-t border-line">
            <summary className="cursor-pointer py-5 text-sm font-medium text-primary">
              Older news ({older.length})
            </summary>
            {older.map((item) => (
              <NewsRow key={item.id} item={item} />
            ))}
          </details>
        )}
      </div>
    </Shell>
  );
}
