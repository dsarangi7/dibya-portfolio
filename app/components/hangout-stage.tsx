"use client";

import Link from "next/link";
import { DotCat } from "@/app/components/dot-cat";

/** A dot cat walks in as the visitor scrolls and sits on the booking button. */
export function HangoutStage() {
  return (
    <section aria-label="Book a session" className="relative my-10 flex flex-col items-center sm:my-16">
      <div className="h-[170px] w-full sm:h-[230px]">
        <DotCat />
      </div>
      <Link
        href="/book"
        className="hangout-button relative inline-flex min-h-12 items-center border border-primary px-6 py-3 font-mono text-base text-primary transition-colors duration-300 hover:bg-primary/10 sm:text-lg"
      >
        Let&apos;s hangout!
      </Link>
      <p className="mt-4 text-center font-mono text-xs text-muted">
        Consulting for battery & energy teams · mentoring for PhDs moving to industry
      </p>
    </section>
  );
}
