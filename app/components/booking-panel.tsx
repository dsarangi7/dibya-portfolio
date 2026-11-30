"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { booking, offerings, type Offering } from "@/app/lib/booking";
import { bookableSlots, dayKey, offsetLabel, timeZones } from "@/app/lib/slots";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthLabel(y: number, m: number) {
  return new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

function handoffUrl(o: Offering, slot: Date, tz: string) {
  const date = dayKey(slot, tz);
  if (booking.calUsername) {
    const q = new URLSearchParams({ month: date.slice(0, 7), date, slot: slot.toISOString(), timezone: tz });
    return `https://cal.com/${booking.calUsername}/${o.calSlug}?${q}`;
  }
  const when = new Intl.DateTimeFormat("en-GB", { timeZone: tz, dateStyle: "full", timeStyle: "short" }).format(slot);
  const subject = `Booking request: ${o.title}`;
  const body = `Hi Dibya,\n\nI'd like to book "${o.title}" (${o.minutes} min, USD ${o.price}).\n\nPreferred time: ${when} (${tz})\n\nA bit about me and what I'd like to cover:\n\n`;
  return `mailto:${booking.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function BookingPanel() {
  const [offeringId, setOfferingId] = useState<Offering["id"]>("consulting");
  const [tz, setTz] = useState<string | null>(null);
  const [picked, setView] = useState<{ y: number; m: number } | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<Date | null>(null);

  const offering = offerings.find((o) => o.id === offeringId)!;

  // Client-only: visitor timezone, deep link (?session=mentoring), and the current month.
  useEffect(() => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const wanted = new URLSearchParams(window.location.search).get("session");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only values once on mount
    setTz(local);
    if (wanted === "mentoring" || wanted === "consulting") setOfferingId(wanted);
  }, []);

  const slots = useMemo(() => (tz ? bookableSlots(offering.minutes, tz) : new Map<string, Date[]>()), [tz, offering.minutes]);
  const firstKey = slots.size ? [...slots.keys()].sort()[0] : null;
  const lastKey = slots.size ? [...slots.keys()].sort().at(-1)! : null;
  // Open on the first month that has a free slot until the visitor navigates.
  const view = useMemo(
    () => picked ?? (firstKey ? { y: Number(firstKey.slice(0, 4)), m: Number(firstKey.slice(5, 7)) - 1 } : null),
    [picked, firstKey],
  );
  const zones = useMemo(() => (tz ? timeZones() : []), [tz]);

  const pick = (id: Offering["id"]) => {
    setOfferingId(id);
    setSlot(null);
  };

  const cells = useMemo(() => {
    if (!view) return [];
    const first = new Date(Date.UTC(view.y, view.m, 1));
    const lead = (first.getUTCDay() + 6) % 7; // Monday-first grid
    const days = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
    const out: (string | null)[] = Array(lead).fill(null);
    for (let d = 1; d <= days; d++) out.push(`${view.y}-${String(view.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    return out;
  }, [view]);

  const canPrev = view && firstKey ? `${view.y}-${String(view.m + 1).padStart(2, "0")}` > firstKey.slice(0, 7) : false;
  const canNext = view && lastKey ? `${view.y}-${String(view.m + 1).padStart(2, "0")}` < lastKey.slice(0, 7) : false;
  const shift = (n: number) => view && setView({ y: view.y + Math.floor((view.m + n) / 12), m: (view.m + n + 12) % 12 });

  const fmtTime = (d: Date) => new Intl.DateTimeFormat(undefined, { timeZone: tz ?? "UTC", hour: "2-digit", minute: "2-digit" }).format(d);
  const fmtDay = (key: string) =>
    new Date(`${key}T12:00:00Z`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Offerings */}
      <div className="space-y-4" role="radiogroup" aria-label="Choose a session">
        {offerings.map((o) => {
          const on = o.id === offeringId;
          return (
            <div
              key={o.id}
              role="radio"
              aria-checked={on}
              tabIndex={0}
              onClick={() => pick(o.id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick(o.id))}
              className={`cursor-pointer border p-6 transition-colors duration-300 sm:p-8 ${
                on ? "border-primary bg-primary/5" : "border-line bg-bg-light/50 hover:border-primary/50"
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-xl font-medium text-title sm:text-2xl">{o.title}</h2>
                <p className="font-mono text-primary">
                  <span className="text-2xl text-title">${o.price}</span> USD · {o.minutes} min
                </p>
              </div>
              <p className="mt-4 leading-7 text-body">{o.summary}</p>
              <ul className="mt-4 space-y-2">
                {o.points.map((p) => (
                  <li key={p} className="flex gap-3 text-body">
                    <span className="mt-2.5 inline-flex h-1.5 w-1.5 shrink-0 bg-primary" />
                    {p}
                  </li>
                ))}
              </ul>
              {o.showcase && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="font-mono text-xs tracking-[0.18em] text-muted uppercase">Work we&apos;ll draw on</p>
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {o.showcase.map((s) => (
                      <li key={s.name} className="text-sm leading-6">
                        {s.href?.startsWith("http") ? (
                          <a
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="accent-link tap-target font-medium text-title"
                          >
                            {s.name} ↗
                          </a>
                        ) : s.href ? (
                          <Link href={s.href} onClick={(e) => e.stopPropagation()} className="accent-link tap-target font-medium text-title">
                            {s.name}
                          </Link>
                        ) : (
                          <span className="font-medium text-title">{s.name}</span>
                        )}
                        <span className="block text-muted">{s.note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Scheduler */}
      <div className="border border-line bg-bg-light/50 p-5 sm:p-8">
        <label className="block">
          <span className="font-mono text-xs tracking-[0.18em] text-muted uppercase">Your timezone</span>
          <select
            value={tz ?? ""}
            onChange={(e) => {
              setTz(e.target.value);
              setDay(null);
              setSlot(null);
            }}
            className="mt-2 min-h-11 w-full border border-line bg-bg px-3 font-mono text-sm text-title"
          >
            {zones.map((z) => (
              <option key={z} value={z}>
                {z.replace(/_/g, " ")} ({offsetLabel(z)})
              </option>
            ))}
          </select>
        </label>

        <div className="mt-6 flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} disabled={!canPrev} aria-label="Previous month" className="h-11 w-11 text-title disabled:opacity-25">
            ←
          </button>
          <p className="font-medium text-title">{view ? monthLabel(view.y, view.m) : " "}</p>
          <button type="button" onClick={() => shift(1)} disabled={!canNext} aria-label="Next month" className="h-11 w-11 text-title disabled:opacity-25">
            →
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-2 font-mono text-[11px] tracking-wider text-muted uppercase">
              {d}
            </span>
          ))}
          {cells.map((key, i) =>
            key ? (
              <button
                key={key}
                type="button"
                disabled={!slots.has(key)}
                aria-pressed={day === key}
                aria-label={fmtDay(key)}
                onClick={() => {
                  setDay(key);
                  setSlot(null);
                }}
                className={`aspect-square min-h-10 text-sm font-medium transition-colors duration-200 ${
                  day === key
                    ? "bg-primary text-bg"
                    : slots.has(key)
                      ? "bg-bg-raised text-title hover:bg-primary/20"
                      : "text-muted/50"
                }`}
              >
                {Number(key.slice(8))}
              </button>
            ) : (
              <span key={`blank-${i}`} />
            ),
          )}
        </div>

        <div className="mt-6 min-h-24">
          {day ? (
            <>
              <p className="text-sm text-body">{fmtDay(day)}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {(slots.get(day) ?? []).map((s) => {
                  const on = slot?.getTime() === s.getTime();
                  return (
                    <button
                      key={s.toISOString()}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSlot(s)}
                      className={`min-h-11 border font-mono text-sm transition-colors duration-200 ${
                        on ? "border-primary bg-primary text-bg" : "border-line text-title hover:border-primary"
                      }`}
                    >
                      {fmtTime(s)}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">{tz ? "Pick a highlighted day to see times." : "Loading your timezone…"}</p>
          )}
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-body">{offering.title}</p>
            <p className="font-mono text-lg text-title">${offering.price}</p>
          </div>
          <p className="mt-1 font-mono text-xs text-muted">
            {slot && tz
              ? `${new Intl.DateTimeFormat(undefined, { timeZone: tz, dateStyle: "medium", timeStyle: "short" }).format(slot)} · ${offering.minutes} min`
              : `${offering.minutes} min · pick a day and time`}
          </p>
          {slot && tz ? (
            <a
              href={handoffUrl(offering, slot, tz)}
              target={booking.calUsername ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="hangout-button mt-5 flex min-h-12 w-full items-center justify-center border border-primary font-mono text-primary hover:bg-primary/10"
            >
              {booking.calUsername ? "Continue to payment →" : "Request this time →"}
            </a>
          ) : (
            <p className="mt-5 flex min-h-12 w-full items-center justify-center border border-line font-mono text-sm text-muted">
              Choose a time to continue
            </p>
          )}
          <p className="mt-3 text-xs leading-5 text-muted">
            {booking.calUsername
              ? "Payment and confirmation happen on Cal.com. You'll get a calendar invite with the call link."
              : "This sends me a request by email. I'll confirm the time and send a payment link."}
          </p>
        </div>
      </div>
    </div>
  );
}
