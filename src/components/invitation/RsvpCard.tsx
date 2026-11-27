"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import type { RsvpChoice, RsvpEntry } from "@/lib/types";
import {
  FloralBouquetSvg,
  StationeryCrestSvg,
  WaxSealSvg,
} from "./VintageArtwork";

interface RsvpCardProps {
  monogram: string;
  initialGuestName: string;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CELEBRATION_PETALS = [
  { id: 1, left: "14%", delay: 0, duration: 2.6, driftX: 16, color: "#C9B282" },
  { id: 2, left: "28%", delay: 0.22, duration: 2.9, driftX: -12, color: "#7D2233" },
  { id: 3, left: "44%", delay: 0.1, duration: 2.5, driftX: 10, color: "#DFCFA8" },
  { id: 4, left: "60%", delay: 0.3, duration: 3.0, driftX: -16, color: "#611724" },
  { id: 5, left: "75%", delay: 0.16, duration: 2.7, driftX: 14, color: "#C9B282" },
  { id: 6, left: "87%", delay: 0.34, duration: 2.8, driftX: -10, color: "#8A9475" },
];

export function RsvpCard({ monogram, initialGuestName }: RsvpCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [submittingChoice, setSubmittingChoice] = useState<RsvpChoice | null>(
    null
  );
  const [submittedEntry, setSubmittedEntry] = useState<RsvpEntry | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const cleanPersonalizedGuest = initialGuestName.trim();

  const handleSubmit = async (choice: RsvpChoice) => {
    if (submittingChoice) return;
    setSubmittingChoice(choice);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          guestName: cleanPersonalizedGuest,
          choice,
          note: "",
        }),
      });

      const data = (await response.json()) as {
        entry?: RsvpEntry;
        error?: string;
      };

      if (!response.ok || !data.entry) {
        throw new Error(
          data.error || "Không thể gửi hồi đáp, vui lòng thử lại."
        );
      }

      setSubmittedEntry(data.entry);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không thể gửi hồi đáp, vui lòng thử lại."
      );
    } finally {
      setSubmittingChoice(null);
    }
  };

  const displayGuest = cleanPersonalizedGuest || "quý khách";

  return (
    <motion.section
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
      className="relative mx-auto mt-16 mb-24 w-full max-w-4xl sm:mt-24"
    >
      {/* Upper Flat-lay Cluster: Cream RSVP Pocket Card + Pull-out Golden Hour Painting */}
      <div className="relative mx-auto flex max-w-2xl flex-col items-center md:items-start">
        {/* Pull-out Golden Hour Oil Painting Insert tucked behind right side of RSVP card */}
        <div
          aria-hidden="true"
          className="paper-shadow-card pointer-events-none absolute right-2 top-6 z-0 hidden h-64 w-52 -rotate-[2deg] overflow-hidden rounded-[2px] border border-[#C9B282]/50 bg-[#EAE2D3] sm:right-6 md:block"
        >
          <Image
            src="/images/golden-hour-painting.jpg"
            alt="Golden Hour painting insert"
            fill
            sizes="210px"
            className="object-cover"
          />
        </div>

        {/* Main Cream RSVP Card with Top-Left Burgundy Wax Seal & Inward Semi-Circular Thumb Notch */}
        <div className="relative z-10 w-full max-w-md px-6 py-9 text-[#23281B] sm:px-10 sm:py-10 md:-rotate-[1.6deg]">
          {/* Masked cream stationery surface so top-left wax seal never gets clipped */}
          <div
            aria-hidden="true"
            className="paper-shadow-card letterpress-inset pointer-events-none absolute inset-0 -z-10 rounded-[3px] bg-[#EFE9DF] md:[mask-image:radial-gradient(circle_16px_at_100%_50%,transparent_15.5px,black_16.5px)]"
          />

          {/* Burgundy Wax Seal pinned at top-left corner (matching reference image 2) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-4 -top-4 z-30 sm:-left-6 sm:-top-5"
          >
            <WaxSealSvg monogram={monogram} size="sm" />
          </div>

          <AnimatePresence mode="popLayout" initial={false}>
            {!submittedEntry ? (
              <motion.div
                key="rsvp-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.14 } }}
                transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
                className="text-center"
              >
                {/* Mixed Pinyon Script + Cormorant Garamond RSVP Crest ("Kindly / R SVP / Here") */}
                <p className="font-calligraphy text-3xl text-[#23281B] sm:text-4xl">
                  Trân Trọng
                </p>

                <div className="my-1 flex items-baseline justify-center leading-none">
                  <span className="font-calligraphy -mr-1 text-6xl text-[#23281B] sm:text-[68px]">
                    R
                  </span>
                  <span className="font-editorial text-4xl font-normal tracking-[0.14em] text-[#23281B] sm:text-[44px]">
                    SVP
                  </span>
                </div>

                <p className="font-calligraphy text-3xl text-[#23281B] sm:text-4xl">
                  Tại Đây
                </p>

                <div className="mx-auto my-4 h-px w-20 bg-gradient-to-r from-transparent via-[#C9B282]/80 to-transparent" />

                <h2 className="font-editorial text-xl font-semibold text-[#23281B] sm:text-2xl">
                  Bạn có đồng ý tham dự không?
                </h2>

                {errorMessage ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-[2px] border border-[#611724]/30 bg-[#611724]/8 px-3.5 py-2 text-xs text-[#611724]"
                  >
                    {errorMessage}
                  </p>
                ) : null}

                {/* Exactly 2 balanced primary choice buttons */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
                  <motion.button
                    type="button"
                    disabled={submittingChoice !== null}
                    onClick={() => handleSubmit("Tôi đồng ý")}
                    whileHover={
                      prefersReducedMotion || submittingChoice !== null
                        ? undefined
                        : { y: -2 }
                    }
                    whileTap={
                      prefersReducedMotion || submittingChoice !== null
                        ? undefined
                        : { scale: 0.985 }
                    }
                    className="inline-flex cursor-pointer items-center justify-center rounded-[2px] border border-[#611724] bg-[#611724] px-4 py-3 text-sm font-medium tracking-wide text-[#FBF8F1] shadow-[0_10px_22px_-10px_#310810] transition-colors duration-200 hover:bg-[#7D2233] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#611724] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                  >
                    {submittingChoice === "Tôi đồng ý"
                      ? "Đang gửi..."
                      : "Tôi đồng ý"}
                  </motion.button>

                  <motion.button
                    type="button"
                    disabled={submittingChoice !== null}
                    onClick={() => handleSubmit("Suy nghĩ")}
                    whileHover={
                      prefersReducedMotion || submittingChoice !== null
                        ? undefined
                        : { y: -2 }
                    }
                    whileTap={
                      prefersReducedMotion || submittingChoice !== null
                        ? undefined
                        : { scale: 0.985 }
                    }
                    className="inline-flex cursor-pointer items-center justify-center rounded-[2px] border border-[#C9B282] bg-[#FAF7F1] px-4 py-3 text-sm font-medium tracking-wide text-[#485130] transition-colors duration-200 hover:border-[#611724]/55 hover:bg-[#EFE8DB] hover:text-[#611724] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#611724] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                  >
                    {submittingChoice === "Suy nghĩ"
                      ? "Đang gửi..."
                      : "Suy nghĩ"}
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="rsvp-confirmed"
                initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                className="relative py-2 text-center"
              >
                {submittedEntry.choice === "Tôi đồng ý" &&
                !prefersReducedMotion ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -top-6 h-44 overflow-hidden"
                  >
                    {CELEBRATION_PETALS.map((petal) => (
                      <motion.span
                        key={petal.id}
                        initial={{ opacity: 0, y: -12, x: 0, rotate: 0 }}
                        animate={{
                          opacity: [0, 0.85, 0],
                          y: [0, 95, 165],
                          x: [0, petal.driftX, petal.driftX * 1.35],
                          rotate: [0, 90, 185],
                        }}
                        transition={{
                          duration: petal.duration,
                          delay: petal.delay,
                          ease: "easeOut",
                        }}
                        style={{
                          left: petal.left,
                          backgroundColor: petal.color,
                        }}
                        className="absolute top-0 h-2.5 w-1.5 rounded-full"
                      />
                    ))}
                  </div>
                ) : null}

                <div className="flex justify-center">
                  <StationeryCrestSvg
                    variant={
                      submittedEntry.choice === "Tôi đồng ý"
                        ? "accepted"
                        : "considering"
                    }
                  />
                </div>

                {submittedEntry.choice === "Tôi đồng ý" ? (
                  <>
                    <p className="font-editorial mt-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#611724]">
                      Đã Ghi Nhận Hồi Đáp
                    </p>
                    <h3 className="font-editorial mt-2 text-2xl font-semibold text-[#23281B] sm:text-3xl">
                      Cảm ơn {displayGuest} đã nhận lời!
                    </h3>
                    <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#5A594F]">
                      Niềm vui của chúng tôi trở nên trọn vẹn hơn khi có sự góp
                      mặt của bạn. Rất mong được đón tiếp bạn trong buổi tiệc
                      sắp tới.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-editorial mt-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#485130]">
                      Đã Ghi Nhận Hồi Đáp
                    </p>
                    <h3 className="font-editorial mt-2 text-2xl font-semibold text-[#23281B] sm:text-3xl">
                      Xin trân trọng cảm ơn {displayGuest}
                    </h3>
                    <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#5A594F]">
                      Rất trân trọng! Bạn cứ thong thả cân nhắc, chúng tôi luôn
                      chờ tin vui từ bạn.
                    </p>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setSubmittedEntry(null)}
                  className="mt-6 cursor-pointer font-editorial text-sm italic text-[#485130] underline decoration-[#C9B282]/80 underline-offset-4 transition-colors hover:text-[#611724]"
                >
                  Chỉnh sửa hồi đáp
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Golden Hour Polaroid 3 (right upper coastal shot, matching reference image 2) */}
        <motion.figure
          whileHover={
            prefersReducedMotion ? undefined : { scale: 1.03, rotate: 1.5 }
          }
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
          className="polaroid-shadow relative z-0 mt-6 hidden w-48 rotate-[4deg] rounded-[2px] bg-[#FAF7F1] p-2.5 pb-7 md:absolute md:-right-10 md:top-20 md:mt-0 md:block lg:-right-16 lg:w-52"
        >
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#23281B]">
            <Image
              src="/images/golden-hour-polaroid-3.jpg"
              alt="Golden Hour twilight coastline"
              fill
              sizes="210px"
              className="object-cover"
            />
          </div>
          <figcaption className="font-editorial mt-2 text-center text-[10px] uppercase tracking-[0.24em] text-[#5A594F]">
            Golden Hour · Dusk
          </figcaption>
        </motion.figure>
      </div>

      {/* Lower Golden Hour Polaroid Duo + Cascading Burgundy Floral Bouquet (matching reference image 2) */}
      <div className="relative mx-auto -mt-4 flex max-w-2xl flex-wrap items-start justify-center gap-4 pt-6 sm:gap-6 md:-mt-2 md:justify-start md:pl-8">
        {/* Polaroid 1 */}
        <motion.figure
          whileHover={
            prefersReducedMotion ? undefined : { scale: 1.03, rotate: 0 }
          }
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
          className="polaroid-shadow relative z-20 w-44 -rotate-[2.5deg] rounded-[2px] bg-[#FAF7F1] p-2.5 pb-7 sm:w-52"
        >
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#23281B]">
            <Image
              src="/images/golden-hour-piano-1.jpg"
              alt="Golden Hour pianist playing grand piano"
              fill
              sizes="220px"
              className="object-cover"
            />
          </div>
          <figcaption className="font-editorial mt-2.5 text-center text-[10px] uppercase tracking-[0.24em] text-[#5A594F]">
            Golden Hour · JVKE
          </figcaption>
        </motion.figure>

        {/* Polaroid 2 */}
        <motion.figure
          whileHover={
            prefersReducedMotion ? undefined : { scale: 1.03, rotate: 0 }
          }
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
          className="polaroid-shadow relative z-10 mt-5 w-44 rotate-[2.2deg] rounded-[2px] bg-[#FAF7F1] p-2.5 pb-7 sm:-ml-4 sm:mt-8 sm:w-52"
        >
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#23281B]">
            <Image
              src="/images/golden-hour-piano-2.jpg"
              alt="Golden Hour grand piano keys arpeggio"
              fill
              sizes="220px"
              className="object-cover"
            />
          </div>
          <figcaption className="font-editorial mt-2.5 text-center text-[10px] uppercase tracking-[0.24em] text-[#5A594F]">
            Golden Hour · Piano
          </figcaption>
        </motion.figure>

        {/* Cascading Calla Lily & Burgundy Floral Cluster bridging the polaroids (matching reference image 2) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 z-30 hidden w-44 sm:block md:right-12 md:-top-32 md:w-52"
        >
          <FloralBouquetSvg variant="polaroid-cluster" />
        </div>
      </div>
    </motion.section>
  );
}
