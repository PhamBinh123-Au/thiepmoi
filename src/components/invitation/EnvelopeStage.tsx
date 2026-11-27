"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useId, useRef, useState } from "react";
import {
  EnvelopeLinerArt,
  FloralBouquetSvg,
  WaxSealSvg,
} from "./VintageArtwork";

interface EnvelopeStageProps {
  headerLabel: string;
  eventTitle: string;
  monogram: string;
  guestName: string;
  phase: "closed" | "opening";
  onOpen: () => void;
}

const SPARKLE_MOTES = [
  { id: 1, x: -42, y: -32, size: 4, delay: 0.08 },
  { id: 2, x: 40, y: -28, size: 3.5, delay: 0.12 },
  { id: 3, x: -54, y: 10, size: 3, delay: 0.1 },
  { id: 4, x: 52, y: 14, size: 4, delay: 0.14 },
  { id: 5, x: -18, y: -48, size: 3.5, delay: 0.15 },
  { id: 6, x: 22, y: -44, size: 4, delay: 0.09 },
];

const SILK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function EnvelopeStage({
  headerLabel,
  eventTitle,
  monogram,
  guestName,
  phase,
  onOpen,
}: EnvelopeStageProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const isOpening = phase === "opening";

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 130, damping: 24, mass: 0.7 });
  const smoothY = useSpring(pointerY, { stiffness: 130, damping: 24, mass: 0.7 });
  const tiltRotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const tiltRotateX = useTransform(smoothY, [-0.5, 0.5], [3, -3]);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isOpening || prefersReducedMotion || e.pointerType !== "mouse") return;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetPointer = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.section
      key="envelope-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: prefersReducedMotion ? 0 : -18,
        scale: prefersReducedMotion ? 1 : 0.985,
        transition: { duration: 0.42, ease: SILK_EASE },
      }}
      className="relative z-10 flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-8"
    >
      {/* Top editorial heading */}
      <motion.header
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -10 }}
        animate={{
          opacity: isOpening ? 0 : 1,
          y: isOpening ? -14 : 0,
        }}
        transition={{ duration: 0.52, ease: SILK_EASE }}
        className="mb-8 flex max-w-xl flex-col items-center text-center sm:mb-10"
      >
        <p className="font-editorial text-xs font-medium uppercase tracking-[0.32em] text-[#485130] sm:text-sm">
          {headerLabel}
        </p>

        <div className="my-2.5 flex items-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C9B282]" />
          <span className="h-1 w-1 rotate-45 bg-[#611724]" />
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C9B282]" />
        </div>

        <h1 className="font-editorial text-2xl italic font-medium text-[#23281B] sm:text-[26px]">
          {eventTitle}
        </h1>

        {guestName ? (
          <div className="mt-2.5 flex flex-col items-center">
            <p className="font-editorial text-base italic tracking-wide text-[#5A594F] sm:text-lg">
              Kính gửi{" "}
              <span className="ml-1 font-semibold text-[#611724]">
                {guestName}
              </span>
            </p>
            <span className="mt-1 h-px w-24 bg-gradient-to-r from-transparent via-[#C9B282]/75 to-transparent" />
          </div>
        ) : null}
      </motion.header>

      {/* Center Interactive 3D Suede Olive Envelope */}
      <div className="perspective-envelope relative flex items-center justify-center">
        <motion.div
          aria-hidden="true"
          animate={{
            scale: isHovered && !isOpening ? 1.03 : 1,
            opacity: isOpening ? 0.28 : 0.44,
          }}
          transition={{ duration: 0.5, ease: SILK_EASE }}
          className="pointer-events-none absolute -bottom-6 h-10 w-[86%] rounded-full bg-[#1E2215]/32 blur-xl"
        />

        {/* Floral bouquet tucked at bottom-left */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, rotate: -6, scale: 0.94 }}
          animate={{
            opacity: isOpening ? 0 : 0.98,
            rotate: isHovered && !isOpening ? -2 : -4,
            scale: isOpening ? 0.95 : 1,
          }}
          transition={{ duration: 0.55, ease: SILK_EASE }}
          className="pointer-events-none absolute -bottom-16 -left-12 z-30 w-32 sm:-bottom-18 sm:-left-16 sm:w-40"
        >
          <FloralBouquetSvg variant="envelope-left" />
        </motion.div>

        <motion.button
          ref={buttonRef}
          type="button"
          onClick={isOpening ? undefined : onOpen}
          disabled={isOpening}
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={resetPointer}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetPointer}
          aria-label="Nhấn để mở thiệp mời"
          style={
            isOpening || prefersReducedMotion
              ? undefined
              : {
                  rotateX: tiltRotateX,
                  rotateY: tiltRotateY,
                }
          }
          animate={
            isOpening && !prefersReducedMotion
              ? {
                  y: 26,
                  scale: 0.98,
                  transition: { duration: 0.95, ease: SILK_EASE },
                }
              : undefined
          }
          whileHover={
            isOpening || prefersReducedMotion
              ? undefined
              : {
                  scale: 1.015,
                  y: -4,
                }
          }
          whileTap={
            isOpening || prefersReducedMotion ? undefined : { scale: 0.992 }
          }
          transition={{ type: "spring", stiffness: 120, damping: 22, mass: 0.95 }}
          className="preserve-3d group relative aspect-[460/300] w-[min(90vw,460px)] cursor-pointer rounded-[4px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#611724] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F5F1E9] disabled:cursor-default"
        >
          {/* Envelope outer shadow & back pocket with upright Golden Hour painting */}
          <div className="paper-shadow-lg absolute inset-0 overflow-hidden rounded-[4px] bg-[#454E2C]">
            <div className="absolute inset-x-2 top-2 bottom-4 overflow-hidden rounded-[3px]">
              <EnvelopeLinerArt className="h-full w-full" />
            </div>
          </div>

          {/* Clean minimalist cream & olive inner stationery cards emerging smoothly */}
          <motion.div
            aria-hidden="true"
            initial={{ y: 24, opacity: 0.96 }}
            animate={
              isOpening
                ? {
                    y: prefersReducedMotion ? -18 : -68,
                    opacity: 1,
                  }
                : {
                    y: 24,
                    opacity: 0.96,
                  }
            }
            transition={{
              delay: isOpening ? (prefersReducedMotion ? 0.05 : 0.6) : 0,
              duration: prefersReducedMotion ? 0.25 : 0.72,
              ease: SILK_EASE,
            }}
            className="pointer-events-none absolute inset-x-6 top-6 bottom-6 z-10 rounded-[3px] border border-[#C9B282]/70 bg-[#F3EDE3] p-3 shadow-md"
          >
            <div className="h-full w-full rounded-[2px] border border-[#485130]/25" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            initial={{ y: 28, rotate: -0.8 }}
            animate={
              isOpening
                ? {
                    y: prefersReducedMotion ? -12 : -52,
                    rotate: -1.8,
                  }
                : { y: 28, rotate: -0.8 }
            }
            transition={{
              delay: isOpening ? (prefersReducedMotion ? 0.05 : 0.66) : 0,
              duration: prefersReducedMotion ? 0.25 : 0.72,
              ease: SILK_EASE,
            }}
            className="pointer-events-none absolute inset-x-8 top-8 bottom-7 z-[9] rounded-[3px] border border-[#DFCFA8]/45 bg-[#485130] p-3 shadow-sm"
          >
            <div className="h-full w-full rounded-[2px] border border-[#DFCFA8]/35" />
          </motion.div>

          {/* Front Suede Olive Flaps */}
          <svg
            viewBox="0 0 460 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-[4px]"
          >
            <defs>
              <filter id={`suede-${uid}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.95"
                  numOctaves="2"
                  stitchTiles="stitch"
                />
                <feColorMatrix type="saturate" values="0" />
                <feComponentTransfer>
                  <feFuncA type="linear" slope="0.06" />
                </feComponentTransfer>
              </filter>
              <linearGradient id={`envL-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#5E683E" />
                <stop offset="100%" stopColor="#49522F" />
              </linearGradient>
              <linearGradient id={`envR-${uid}`} x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#566039" />
                <stop offset="100%" stopColor="#444C2B" />
              </linearGradient>
              <linearGradient id={`envB-${uid}`} x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#616C41" />
                <stop offset="100%" stopColor="#4C5532" />
              </linearGradient>
            </defs>

            <path d="M0 0L235 156L0 300V0Z" fill={`url(#envL-${uid})`} />
            <path d="M460 0L225 156L460 300V0Z" fill={`url(#envR-${uid})`} />
            <path
              d="M0 300L192 146C214 128 246 128 268 146L460 300H0Z"
              fill={`url(#envB-${uid})`}
            />
            <rect
              width="460"
              height="300"
              filter={`url(#suede-${uid})`}
              style={{ mixBlendMode: "overlay" }}
            />
            <path
              d="M0 300L192 146C214 128 246 128 268 146L460 300"
              stroke="rgba(251, 248, 241, 0.16)"
              strokeWidth="1.2"
            />
            <path
              d="M1 1L186 144M459 1L274 144"
              stroke="rgba(30, 34, 21, 0.3)"
              strokeWidth="1"
            />
          </svg>

          {/* Upper Triangular Flap (3D rotateX open to 180deg, seamless flush hinge + upright olive-framed painting liner) */}
          <motion.div
            initial={{ rotateX: 0, zIndex: 30, z: 2 }}
            animate={
              isOpening
                ? {
                    rotateX: prefersReducedMotion ? 165 : 180,
                    zIndex: 5,
                    z: 0,
                  }
                : {
                    rotateX: 0,
                    zIndex: 30,
                    z: 2,
                  }
            }
            transition={{
              rotateX: {
                delay: isOpening ? (prefersReducedMotion ? 0 : 0.22) : 0,
                duration: prefersReducedMotion ? 0.3 : 0.85,
                ease: SILK_EASE,
              },
              zIndex: {
                delay: isOpening ? 0.58 : 0,
              },
            }}
            style={{
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
          >
            {/* Front Suede Flap */}
            <div className="backface-hidden absolute inset-0">
              <svg
                viewBox="0 0 460 174"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-full w-full drop-shadow-[0_10px_14px_rgba(30,34,21,0.32)]"
              >
                <defs>
                  <linearGradient id={`envT-${uid}`} x1="0.5" y1="0" x2="0.5" y2="1">
                    <stop offset="0%" stopColor="#657045" />
                    <stop offset="72%" stopColor="#555F38" />
                    <stop offset="100%" stopColor="#4B5430" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 3C0 1.3 1.3 0 3 0H457C458.7 0 460 1.3 460 3L254 156C240 166.5 220 166.5 206 156L0 3Z"
                  fill={`url(#envT-${uid})`}
                />
                <path
                  d="M2 3L206 154C220 164.5 240 164.5 254 154L458 3"
                  stroke="rgba(223, 207, 168, 0.24)"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Back Liner Face: tip points UP (y=10) and base sits FLUSH at hinge (y=174), keeping Golden Hour painting upright with olive border */}
            <div
              className="backface-hidden absolute inset-0 overflow-hidden"
              style={{
                transform: "rotateX(180deg)",
              }}
            >
              {/* Olive flap border matching front silhouette, inverted around hinge */}
              <div
                className="relative h-full w-full bg-[#555F38]"
                style={{
                  clipPath:
                    "polygon(0% 100%, 100% 100%, 100% 98%, 55% 10%, 50% 6%, 45% 10%, 0% 98%)",
                }}
              >
                {/* Inner framed Golden Hour painting (right-side up, zero scale-y flip!) */}
                <div
                  className="absolute inset-x-3 top-3 bottom-0 overflow-hidden"
                  style={{
                    clipPath:
                      "polygon(0% 100%, 100% 100%, 54% 9%, 50% 5%, 46% 9%)",
                  }}
                >
                  <EnvelopeLinerArt className="h-full w-full" />
                  {/* Subtle fold crease shadow along bottom hinge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/28 to-transparent"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Burgundy Wax Seal — elevated at Z=28..36 strictly above flap */}
          <AnimatePresence>
            {!isOpening ? (
              <motion.div
                key="wax-seal-closed"
                initial={{ opacity: 1, scale: 1, y: 0, z: 28 }}
                animate={{
                  scale: isHovered && !prefersReducedMotion ? 1.07 : 1,
                  y: isHovered && !prefersReducedMotion ? -2 : 0,
                  z: isHovered && !prefersReducedMotion ? 36 : 28,
                }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0, transition: { duration: 0.2 } }
                    : {
                        rotate: [0, -3, 3, -1, 0],
                        y: [0, -3, -14],
                        z: 44,
                        scale: [1, 1.05, 1.12],
                        opacity: [1, 0.9, 0],
                        transition: {
                          duration: 0.36,
                          times: [0, 0.35, 1],
                          ease: SILK_EASE,
                        },
                      }
                }
                transition={{
                  type: "spring",
                  stiffness: 150,
                  damping: 20,
                }}
                className="pointer-events-none absolute left-1/2 top-[53%] z-50 -translate-x-1/2 -translate-y-1/2"
              >
                <WaxSealSvg
                  monogram={monogram}
                  size="lg"
                  glowing={isHovered}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Champagne Dust Motes on Wax Release */}
          {isOpening && !prefersReducedMotion ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[53%] z-50"
            >
              {SPARKLE_MOTES.map((mote) => (
                <motion.span
                  key={mote.id}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
                  animate={{
                    opacity: [0, 0.9, 0],
                    x: mote.x,
                    y: mote.y,
                    scale: [0.4, 1.1, 0.2],
                  }}
                  transition={{
                    duration: 0.58,
                    delay: mote.delay,
                    ease: SILK_EASE,
                  }}
                  style={{
                    width: mote.size,
                    height: mote.size,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DFCFA8] shadow-[0_0_8px_rgba(201,178,130,0.8)]"
                />
              ))}
            </div>
          ) : null}
        </motion.button>
      </div>

      {/* Bottom minimalist prompt */}
      <motion.div
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
        animate={{
          opacity: isOpening ? 0 : 1,
          y: isOpening ? 8 : 0,
        }}
        transition={{ duration: 0.5, delay: 0.1, ease: SILK_EASE }}
        className="mt-10 flex flex-col items-center gap-2 text-center sm:mt-12"
      >
        <motion.p
          animate={
            prefersReducedMotion || isOpening
              ? undefined
              : { opacity: [0.55, 0.95, 0.55] }
          }
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="font-editorial text-base italic tracking-wide text-[#5A594F] sm:text-lg"
        >
          Nhấn để mở thiệp...
        </motion.p>
      </motion.div>
    </motion.section>
  );
}
