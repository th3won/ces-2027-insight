import type { EventItem } from "@/types/schema";

export type SupportedTimezone = "America/Los_Angeles" | "Asia/Seoul";

export interface FormattedEventTime {
  dateKey: string; // YYYY-MM-DD in target timezone
  dateLabel: string; // e.g., "2027.01.06 (수)"
  timeRange: string; // e.g., "11:30 – 12:30"
  tzShort: string; // "PST" | "KST"
  dayShiftNote: string | null; // e.g., "현지 1/5 → 한국 1/6 (+1일)"
}

/**
 * Converts an ISO timestamp with explicit offset (e.g. -08:00 for Las Vegas PST)
 * into the target IANA timezone using Intl.DateTimeFormat, preserving exact date rollovers.
 */
export function formatEventInTimezone(
  startIso: string,
  endIso: string | null,
  tz: SupportedTimezone,
  locale: "ko" | "en" = "ko",
  timeTbd = false
): FormattedEventTime {
  const startDate = new Date(startIso);
  const tzShort = tz === "America/Los_Angeles" ? "PST" : "KST";

  const partsFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const pstDateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(startDate);

  const targetDateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(startDate);

  const weekdayFormatter = new Intl.DateTimeFormat(locale === "ko" ? "ko-KR" : "en-US", {
    timeZone: tz,
    month: "short",
    day: "numeric",
    weekday: "short",
  });

  const dateLabel = weekdayFormatter.format(startDate);

  const formatHm = (d: Date) => {
    const parts = partsFormatter.formatToParts(d);
    const h = parts.find((p) => p.type === "hour")?.value ?? "00";
    const m = parts.find((p) => p.type === "minute")?.value ?? "00";
    return `${h === "24" ? "00" : h}:${m}`;
  };

  let timeRange: string;
  if (timeTbd) {
    timeRange = locale === "ko" ? "시간 미정 (TBD)" : "Time TBD";
  } else if (endIso) {
    const endDate = new Date(endIso);
    timeRange = `${formatHm(startDate)} – ${formatHm(endDate)}`;
  } else {
    timeRange = `${formatHm(startDate)}`;
  }

  let dayShiftNote: string | null = null;
  if (tz === "Asia/Seoul" && targetDateKey !== pstDateKey) {
    dayShiftNote =
      locale === "ko"
        ? `현지 ${pstDateKey.slice(5)} → 한국 ${targetDateKey.slice(5)} (+1일)`
        : `PST ${pstDateKey.slice(5)} → KST ${targetDateKey.slice(5)} (+1d)`;
  }

  return {
    dateKey: targetDateKey,
    dateLabel,
    timeRange,
    tzShort,
    dayShiftNote,
  };
}

/**
 * Calculates D-Day countdown to CES 2027 official opening (Jan 6, 2027 08:30 PST)
 * and Media Days (Jan 4, 2027 15:00 PST).
 */
export function getCesCountdown(now: Date = new Date()) {
  const expoStart = new Date("2027-01-06T08:30:00-08:00");
  const mediaStart = new Date("2027-01-04T15:00:00-08:00");
  const diffMs = expoStart.getTime() - now.getTime();
  const mediaDiffMs = mediaStart.getTime() - now.getTime();

  const days = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  const hours = Math.max(0, Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
  const minutes = Math.max(0, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
  const mediaDays = Math.max(0, Math.ceil(mediaDiffMs / (1000 * 60 * 60 * 24)));

  return {
    days,
    hours,
    minutes,
    mediaDays,
    isOngoingOrPast: diffMs <= 0,
  };
}

/**
 * Detects time overlaps among a list of selected events (ignoring timeTbd events).
 * Returns a Map<eventId, overlappingEventIds[]>.
 */
export function detectScheduleOverlaps(events: EventItem[]): Map<string, string[]> {
  const overlaps = new Map<string, string[]>();
  const timed = events.filter((e) => !e.timeTbd);

  for (let i = 0; i < timed.length; i++) {
    const a = timed[i];
    const aStart = new Date(a.startIsoPst).getTime();
    const aEnd = a.endIsoPst ? new Date(a.endIsoPst).getTime() : aStart + 60 * 60 * 1000;

    for (let j = i + 1; j < timed.length; j++) {
      const b = timed[j];
      const bStart = new Date(b.startIsoPst).getTime();
      const bEnd = b.endIsoPst ? new Date(b.endIsoPst).getTime() : bStart + 60 * 60 * 1000;

      if (aStart < bEnd && bStart < aEnd) {
        overlaps.set(a.id, [...(overlaps.get(a.id) ?? []), b.id]);
        overlaps.set(b.id, [...(overlaps.get(b.id) ?? []), a.id]);
      }
    }
  }
  return overlaps;
}

function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

/**
 * Generates an RFC 5545 compliant .ics calendar file for one or more CES 2027 events.
 */
export function generateIcsCalendar(events: EventItem[]): string {
  const dtstamp = toIcsUtc(new Date());
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CES 2027 INSIGHT//Technology Intelligence Platform//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:CES 2027 INSIGHT Schedule",
  ];

  for (const ev of events) {
    const start = new Date(ev.startIsoPst);
    const end = ev.endIsoPst ? new Date(ev.endIsoPst) : new Date(start.getTime() + 60 * 60 * 1000);
    const location = ev.room ? `${ev.venueName}, ${ev.room}` : ev.venueName;
    const desc = `${ev.descriptionKo} | Source: ${ev.sourceLocator} (${ev.sourceAsOf}, ${ev.verificationStatus})`;

    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.id}@ces2027insight.local`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${toIcsUtc(start)}`,
      `DTEND:${toIcsUtc(end)}`,
      `SUMMARY:${escapeIcsText(ev.titleKo)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(desc)}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
