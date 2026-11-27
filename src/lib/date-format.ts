import type { InvitationData } from "./types";

const WEEKDAYS_VI = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];

export interface EditorialDateParts {
  weekdayUpper: string;
  weekdayTitle: string;
  dayPadded: string;
  monthNumber: string;
  monthLabelUpper: string;
  year: string;
  fullVietnamese: string;
}

export function parseEventDateParts(eventDate: string): EditorialDateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eventDate.trim());
  if (!match) {
    return {
      weekdayUpper: "CHỦ NHẬT",
      weekdayTitle: "Chủ Nhật",
      dayPadded: "20",
      monthNumber: "12",
      monthLabelUpper: "THÁNG 12",
      year: "2026",
      fullVietnamese: eventDate || "20 tháng 12, 2026",
    };
  }

  const yearNum = Number(match[1]);
  const monthNum = Number(match[2]);
  const dayNum = Number(match[3]);
  const utcDate = new Date(Date.UTC(yearNum, monthNum - 1, dayNum));
  const weekday = WEEKDAYS_VI[utcDate.getUTCDay()] ?? "Chủ Nhật";
  const dayPadded = String(dayNum).padStart(2, "0");
  const monthPadded = String(monthNum).padStart(2, "0");

  return {
    weekdayUpper: weekday.toUpperCase(),
    weekdayTitle: weekday,
    dayPadded,
    monthNumber: monthPadded,
    monthLabelUpper: `THÁNG ${monthNum}`,
    year: String(yearNum),
    fullVietnamese: `${weekday}, ngày ${dayPadded} tháng ${monthPadded} năm ${yearNum}`,
  };
}

export function formatEventTimeVi(eventTime: string): string {
  const trimmed = eventTime.trim();
  const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (!match) return trimmed || "18:30";
  const hh = match[1].padStart(2, "0");
  const mm = match[2];
  return `${hh}:${mm}`;
}

export function formatTimestampVi(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Builds an RFC 5545 .ics calendar payload in local event time (UTC+7 Asia/Ho_Chi_Minh).
 */
export function buildInvitationIcs(invitation: InvitationData): string {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(invitation.eventDate.trim());
  const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(invitation.eventTime.trim());

  const year = dateMatch ? Number(dateMatch[1]) : 2026;
  const month = dateMatch ? Number(dateMatch[2]) : 12;
  const day = dateMatch ? Number(dateMatch[3]) : 20;
  const hour = timeMatch ? Number(timeMatch[1]) : 18;
  const minute = timeMatch ? Number(timeMatch[2]) : 30;

  // Convert Asia/Ho_Chi_Minh (UTC+7) to UTC timestamps for maximum calendar app compatibility.
  const startUtc = new Date(Date.UTC(year, month - 1, day, hour - 7, minute, 0));
  const endUtc = new Date(startUtc.getTime() + 3 * 60 * 60 * 1000);

  const fmtUtc = (d: Date) =>
    `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(
      d.getUTCDate()
    ).padStart(2, "0")}T${String(d.getUTCHours()).padStart(2, "0")}${String(
      d.getUTCMinutes()
    ).padStart(2, "0")}00Z`;

  const location = [invitation.venueName, invitation.venueAddress]
    .filter(Boolean)
    .join(", ");

  const descriptionParts = [
    `Kính mời tham dự cùng ${invitation.inviterName}.`,
    invitation.invitationMessage,
    invitation.shortNote,
    invitation.mapsUrl ? `Bản đồ: ${invitation.mapsUrl}` : "",
  ].filter(Boolean);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ThiepMoi//VintageEditorial//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:thiepmoi-${year}${month}${day}-${hour}${minute}@thiepmoi.local`,
    `DTSTAMP:${fmtUtc(new Date())}`,
    `DTSTART:${fmtUtc(startUtc)}`,
    `DTEND:${fmtUtc(endUtc)}`,
    `SUMMARY:${escapeIcsText(`${invitation.eventTitle} — ${invitation.inviterName}`)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(descriptionParts.join("\n"))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
