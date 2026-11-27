"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { CalendarPlus, ChevronDown, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import {
  buildInvitationIcs,
  formatEventTimeVi,
  parseEventDateParts,
} from "@/lib/date-format";
import type { InvitationData } from "@/lib/types";
import {
  EnvelopeLinerArt,
  FloralBouquetSvg,
  WaxSealSvg,
} from "./VintageArtwork";

interface StationeryCollageProps {
  invitation: InvitationData;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Splits "A & B" into stacked calligraphic lines like "Liam / & / ..." in reference image 1.
 */
function renderInviterCalligraphy(inviterName: string) {
  const ampIndex = inviterName.indexOf("&");
  if (ampIndex > 0 && ampIndex < inviterName.length - 1) {
    const left = inviterName.slice(0, ampIndex).trim();
    const right = inviterName.slice(ampIndex + 1).trim();
    if (left && right) {
      return (
        <span className="flex flex-col items-center leading-[1.08]">
          <span>{left}</span>
          <span className="my-0.5 text-[0.78em] text-[#DFCFA8]">&amp;</span>
          <span>{right}</span>
        </span>
      );
    }
  }
  return <span>{inviterName}</span>;
}

export function StationeryCollage({ invitation }: StationeryCollageProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const leftFloralY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const rightFloralY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  const dateParts = parseEventDateParts(invitation.eventDate);
  const formattedTime = formatEventTimeVi(invitation.eventTime);

  const handleDownloadIcs = () => {
    const icsContent = buildInvitationIcs(invitation);
    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `thiep-moi-${invitation.eventDate || "su-kien"}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-4xl">
      {/* Top Opened Suede Olive Envelope (tilted gracefully like reference image 1) */}
      <motion.div
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.68, ease: EDITORIAL_EASE }}
        className="relative mx-auto flex w-full max-w-lg flex-col items-center pt-4 sm:pt-6"
      >
        <div className="relative z-10 w-[min(88vw,400px)] -rotate-[3.5deg]">
          {/* Open Upper Triangular Flap revealing Golden Hour oil painting */}
          <div
            className="relative mx-auto h-36 w-full overflow-hidden drop-shadow-[0_-6px_14px_rgba(30,34,21,0.16)] sm:h-40"
            style={{
              clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
            }}
          >
            {/* Outer olive flap edge framing the Golden Hour painting liner */}
            <div className="h-full w-full bg-[#555F38] p-2.5 pb-0 sm:p-3 sm:pb-0">
              <div
                className="h-full w-full overflow-hidden"
                style={{
                  clipPath: "polygon(50% 3%, 98% 100%, 2% 100%)",
                }}
              >
                <EnvelopeLinerArt className="h-full w-full" />
              </div>
            </div>
          </div>

          {/* Olive Pocket with Golden Hour painting peek in V-lip & Wax Seal on front */}
          <div className="paper-shadow-lg relative -mt-px h-28 overflow-visible rounded-b-[4px] bg-[#555F38] sm:h-32">
            {/* Inner V-pocket Golden Hour painting peek */}
            <div
              className="absolute inset-x-3 top-0 h-16 overflow-hidden"
              style={{
                clipPath: "polygon(0% 0%, 100% 0%, 50% 100%)",
              }}
            >
              <EnvelopeLinerArt className="h-24 w-full" />
            </div>

            <svg
              viewBox="0 0 400 128"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative z-10 h-full w-full rounded-b-[4px]"
            >
              <path d="M0 0L200 84L0 128V0Z" fill="#57623A" />
              <path d="M400 0L200 84L400 128V0Z" fill="#4C5532" />
              <path
                d="M0 128L170 64C188 57 212 57 230 64L400 128H0Z"
                fill="#5E693E"
              />
              <path
                d="M0 128L170 64C188 57 212 57 230 64L400 128"
                stroke="rgba(223, 207, 168, 0.25)"
                strokeWidth="1"
              />
            </svg>

            {/* Burgundy Wax Seal seated right on front pocket lip (exact reference placement) */}
            <div className="pointer-events-none absolute left-1/2 top-[62%] z-30 -translate-x-1/2 -translate-y-1/2">
              <WaxSealSvg monogram={invitation.monogram} size="sm" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Step 3: Two Overlapping Vintage Editorial Stationery Cards + Floral Bouquets */}
      <div className="relative z-20 -mt-3 grid grid-cols-1 items-start gap-6 sm:-mt-4 md:grid-cols-12 md:gap-0">
        {/* Left Burgundy/Amaranthus Floral Bouquet overlapping Envelope & Olive Card */}
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: leftFloralY }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute -top-24 left-1 z-30 w-32 sm:-top-28 sm:left-6 sm:w-40"
        >
          <FloralBouquetSvg variant="envelope-left" />
        </motion.div>

        {/* Right Calla/Burgundy/Hydrangea Floral Bouquet tucked between Envelope & Cream Date Card */}
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: rightFloralY }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.26, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute -top-28 right-4 z-30 w-28 sm:-top-34 sm:right-16 sm:w-36"
        >
          <FloralBouquetSvg variant="envelope-right" />
        </motion.div>

        {/* Card 1: Dark Olive Card (with 4 Pearl Studs & Pinyon Script Calligraphy) */}
        <motion.article
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.14,
            type: "spring",
            stiffness: 118,
            damping: 21,
            mass: 0.92,
          }}
          className="paper-shadow-card relative z-10 rounded-[3px] bg-[#485130] p-3.5 text-[#FBF8F1] sm:p-4.5 md:col-start-1 md:col-span-7 md:row-start-1 md:mt-4 md:-rotate-[2deg]"
        >
          {/* Double Hairline Frame + 4 Luminous Corner Pearl Studs */}
          <div className="relative flex flex-col items-center rounded-[2px] border border-[#DFCFA8]/65 px-5 py-8 text-center sm:px-7 sm:py-10 md:pr-20">
            <span
              aria-hidden="true"
              className="absolute left-3 top-3 h-2 w-2 rounded-full bg-radial from-white via-[#DFCFA8] to-[#9B8B68] shadow-xs"
            />
            <span
              aria-hidden="true"
              className="absolute right-3 top-3 h-2 w-2 rounded-full bg-radial from-white via-[#DFCFA8] to-[#9B8B68] shadow-xs"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-3 left-3 h-2 w-2 rounded-full bg-radial from-white via-[#DFCFA8] to-[#9B8B68] shadow-xs"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-3 right-3 h-2 w-2 rounded-full bg-radial from-white via-[#DFCFA8] to-[#9B8B68] shadow-xs"
            />

            <p className="font-editorial text-xs font-medium uppercase tracking-[0.26em] text-[#F3EDE3] sm:text-[13px]">
              {invitation.headerLabel}
            </p>

            {/* Large Pinyon Script Inviter Calligraphy */}
            <h2 className="font-calligraphy mt-6 px-2 text-[clamp(2.35rem,4.4vw,3.35rem)] font-normal text-[#FBF8F1]">
              {renderInviterCalligraphy(invitation.inviterName)}
            </h2>

            <div className="my-5 h-px w-16 bg-gradient-to-r from-transparent via-[#DFCFA8]/60 to-transparent" />

            <p className="max-w-xs text-[13px] leading-7 font-light text-[#F3EDE3]/90 sm:text-sm">
              {invitation.invitationMessage}
            </p>

            {invitation.shortNote ? (
              <p className="mt-4 max-w-[270px] border-t border-[#DFCFA8]/25 pt-3 text-xs leading-relaxed italic text-[#DFCFA8]/90">
                {invitation.shortNote}
              </p>
            ) : null}
          </div>
        </motion.article>

        {/* Card 2: Warm Cream Date & Venue Card (Notched-Corner Inner Frame, Pinyon Script Month) */}
        <motion.article
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 44 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.24,
            type: "spring",
            stiffness: 118,
            damping: 21,
            mass: 0.92,
          }}
          className="paper-shadow-card letterpress-inset relative z-20 rounded-[3px] bg-[#F3EDE3] p-4 text-[#23281B] sm:p-5 md:col-start-7 md:col-span-6 md:row-start-1 md:mt-2 md:rotate-[1.8deg]"
        >
          {/* Decorative Notched-Corner Olive Hairline SVG Frame (matches reference image 1) */}
          <div className="relative px-4 py-8 text-center sm:px-6 sm:py-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 300 400"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full text-[#485130]"
            >
              <path
                d="M 18 4 L 282 4 Q 282 18 296 18 L 296 382 Q 282 382 282 396 L 18 396 Q 18 382 4 382 L 4 18 Q 18 18 18 4 Z"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.48"
                strokeWidth="1.2"
              />
            </svg>

            <div className="relative z-10 flex flex-col items-center">
              <p className="font-editorial text-[11px] font-medium uppercase tracking-[0.26em] text-[#485130]">
                {dateParts.weekdayUpper}
              </p>

              {/* Reference Editorial Date Stack: Day numeral / Pinyon Script Month / Year */}
              <span className="font-editorial mt-2 text-4xl leading-none font-normal text-[#23281B] sm:text-[42px]">
                {dateParts.dayPadded}
              </span>

              <span className="font-calligraphy my-1 text-5xl leading-[1.15] text-[#23281B] sm:text-[58px]">
                Tháng {dateParts.monthNumber}
              </span>

              <span className="font-editorial text-3xl leading-none font-normal tracking-[0.04em] text-[#23281B] sm:text-4xl">
                {dateParts.year}
              </span>

              {/* Uppercase Time & Venue matching "AT 3:45PM / CABLE BAY VINEYARD..." */}
              <p className="font-editorial mt-6 text-sm font-medium uppercase tracking-[0.16em] text-[#23281B]">
                LÚC {formattedTime}
              </p>
              <h3 className="font-editorial mt-1.5 text-sm font-semibold uppercase tracking-[0.12em] text-[#23281B] sm:text-[15px]">
                {invitation.venueName}
              </h3>
              <p className="font-editorial mt-1 max-w-xs text-xs uppercase leading-relaxed tracking-[0.08em] text-[#5A594F]">
                {invitation.venueAddress}
              </p>

              {/* Understated Stationery Actions */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {invitation.mapsUrl ? (
                  <a
                    href={invitation.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#611724] bg-[#611724] px-3.5 py-2 text-xs font-medium tracking-wide text-[#FBF8F1] shadow-[0_8px_16px_-10px_#310810] transition-colors duration-200 hover:bg-[#7D2233]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Xem bản đồ</span>
                  </a>
                ) : null}

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#C9B282] bg-[#FAF7F1] px-3.5 py-2 text-xs font-medium tracking-wide text-[#485130] transition-colors duration-200 hover:border-[#485130]/55 hover:bg-[#EFE8DB]"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#611724]" />
                  <span>Lưu vào lịch</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDetailsOpen((prev) => !prev)}
                  aria-expanded={detailsOpen}
                  className="inline-flex cursor-pointer items-center gap-1 px-2 py-2 text-xs font-medium text-[#485130] transition-colors hover:text-[#611724]"
                >
                  <span>Chi tiết</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-300 ${
                      detailsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <div
                className={`grid w-full transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  detailsOpen
                    ? "mt-3.5 grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="rounded-[2px] border border-[#C9B282]/55 bg-[#FAF7F1] p-3 text-left text-xs leading-relaxed text-[#3A432C]">
                    <p>
                      <strong className="font-semibold text-[#611724]">
                        Thời gian:
                      </strong>{" "}
                      {dateParts.fullVietnamese}, lúc {formattedTime}
                    </p>
                    <p className="mt-1">
                      <strong className="font-semibold text-[#611724]">
                        Địa điểm:
                      </strong>{" "}
                      {invitation.venueName} — {invitation.venueAddress}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.article>
      </div>
    </div>
  );
}
