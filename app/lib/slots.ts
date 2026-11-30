/** Timezone-aware slot maths for the booking page, with no date library. */
import { booking } from "@/app/lib/booking";

/** Minutes that `tz` is ahead of UTC at the given instant. */
export function tzOffset(at: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** The UTC instant of a wall-clock time in `tz`. */
export function zonedToUtc(y: number, m: number, d: number, hour: number, minute: number, tz: string): Date {
  const guess = Date.UTC(y, m, d, hour, minute);
  let utc = guess - tzOffset(new Date(guess), tz) * 60000;
  utc = guess - tzOffset(new Date(utc), tz) * 60000; // second pass settles DST edges
  return new Date(utc);
}

/** "YYYY-MM-DD" for an instant as seen in `tz`. */
export function dayKey(at: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}

/**
 * All bookable start times in the next `horizonDays`, from the host's working
 * hours, grouped by the visitor's local day.
 */
export function bookableSlots(minutes: number, visitorTz: string, now = new Date()): Map<string, Date[]> {
  const out = new Map<string, Date[]>();
  const earliest = now.getTime() + booking.noticeHours * 3600_000;
  const latest = now.getTime() + booking.horizonDays * 86400_000;
  const hostToday = dayKey(now, booking.hostTimeZone).split("-").map(Number);
  for (let i = 0; i <= booking.horizonDays + 1; i++) {
    const day = new Date(Date.UTC(hostToday[0], hostToday[1] - 1, hostToday[2] + i));
    if (!booking.workDays.includes(day.getUTCDay())) continue;
    for (let h = booking.startHour; h * 60 + minutes <= booking.endHour * 60; h++) {
      const at = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h, 0, booking.hostTimeZone);
      if (at.getTime() < earliest || at.getTime() > latest) continue;
      const key = dayKey(at, visitorTz);
      if (!out.has(key)) out.set(key, []);
      out.get(key)!.push(at);
    }
  }
  return out;
}

export function timeZones(): string[] {
  const intl = Intl as typeof Intl & { supportedValuesOf?: (k: string) => string[] };
  return intl.supportedValuesOf ? intl.supportedValuesOf("timeZone") : ["UTC", booking.hostTimeZone];
}

/** "GMT+01:00"-style label for a timezone right now. */
export function offsetLabel(tz: string, at = new Date()): string {
  const off = tzOffset(at, tz);
  const sign = off >= 0 ? "+" : "-";
  const a = Math.abs(off);
  return `GMT${sign}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}
