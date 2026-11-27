"use client";

import Image from "next/image";
import { useId } from "react";

/**
 * Warm matte stationery board backdrop + ultra-fine cotton paper grain.
 */
export function PaperGrainOverlay() {
  const filterId = useId();
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 70% at 45% 24%, #FAF8F3 0%, #F4EFE6 56%, #EAE2D3 100%)",
        }}
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-[0.028] mix-blend-multiply"
      >
        <filter id={filterId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>
    </>
  );
}

interface WaxSealSvgProps {
  monogram: string;
  size?: "lg" | "sm";
  glowing?: boolean;
  className?: string;
}

/**
 * Glossy burgundy wax seal with molten outer rim and Pinyon Script embossed monogram,
 * matching the deep wine seal in the reference stationery.
 */
export function WaxSealSvg({
  monogram,
  size = "lg",
  glowing = false,
  className = "",
}: WaxSealSvgProps) {
  const uid = useId().replace(/:/g, "");
  const dim = size === "lg" ? 94 : 62;
  const cleanMonogram = (monogram || "Q&N").slice(0, 5);
  const fontSize =
    cleanMonogram.length >= 4
      ? size === "lg"
        ? 22
        : 15
      : cleanMonogram.length === 3
        ? size === "lg"
          ? 27
          : 18
        : size === "lg"
          ? 30
          : 20;

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none transition-[filter] duration-500 ${className}`}
      style={{
        filter: glowing
          ? "drop-shadow(0 12px 20px rgba(36, 5, 11, 0.62)) drop-shadow(0 0 16px rgba(201, 178, 130, 0.45))"
          : "drop-shadow(0 9px 16px rgba(36, 5, 11, 0.54)) drop-shadow(0 3px 5px rgba(36, 5, 11, 0.36))",
      }}
    >
      <defs>
        <radialGradient
          id={`waxBase-${uid}`}
          cx="34%"
          cy="28%"
          r="74%"
          fx="28%"
          fy="22%"
        >
          <stop offset="0%" stopColor="#8E2438" />
          <stop offset="40%" stopColor="#651624" />
          <stop offset="78%" stopColor="#480E18" />
          <stop offset="100%" stopColor="#2C060D" />
        </radialGradient>
        <radialGradient id={`waxDish-${uid}`} cx="64%" cy="68%" r="72%">
          <stop offset="0%" stopColor="#771D2E" />
          <stop offset="56%" stopColor="#54121E" />
          <stop offset="100%" stopColor="#31070F" />
        </radialGradient>
        <linearGradient
          id={`waxLip-${uid}`}
          x1="15%"
          y1="10%"
          x2="85%"
          y2="90%"
        >
          <stop offset="0%" stopColor="#A53A4E" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#651624" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#27050B" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient
          id={`waxText-${uid}`}
          x1="20%"
          y1="15%"
          x2="80%"
          y2="85%"
        >
          <stop offset="0%" stopColor="#F5E4CA" />
          <stop offset="55%" stopColor="#D7BE96" />
          <stop offset="100%" stopColor="#A68757" />
        </linearGradient>
      </defs>

      {/* Organic hand-poured molten wax outer edge */}
      <path
        d="M59 5.5C68.5 5 77 8.5 85.5 12.2C94.5 16.2 104.2 21.8 109.4 31C114.6 40.2 114.8 51.5 113.8 62.5C112.8 73.2 110.2 84.8 102.8 93.8C95.4 102.8 83.2 109.5 71 112.2C58.8 114.8 46.5 114 35.2 109C23.8 104 13.8 94.8 9.2 83.2C4.6 71.6 5.2 57.8 8.4 45.2C11.6 32.6 17.6 21.8 27.2 14.8C36.8 7.8 48.2 6.1 59 5.5Z"
        fill={`url(#waxBase-${uid})`}
      />

      {/* Specular glossy highlight */}
      <path
        d="M21 34C27.5 21.5 41.5 12.8 57.5 11.5C69 10.5 80.2 13.8 89 20.5"
        stroke="rgba(255, 224, 218, 0.34)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Raised outer wax lip */}
      <circle
        cx="60"
        cy="60"
        r="39.5"
        fill={`url(#waxDish-${uid})`}
        stroke={`url(#waxLip-${uid})`}
        strokeWidth="3.4"
      />

      {/* Recessed debossed stamp ring */}
      <circle
        cx="60"
        cy="60"
        r="34.2"
        fill="none"
        stroke="rgba(24, 3, 7, 0.78)"
        strokeWidth="2.2"
      />
      <circle
        cx="60"
        cy="60"
        r="32.4"
        fill="none"
        stroke="rgba(235, 212, 174, 0.25)"
        strokeWidth="0.8"
      />

      {/* Calligraphic Pinyon Script Monogram */}
      <text
        x="60"
        y="62"
        textAnchor="middle"
        dominantBaseline="central"
        fill={`url(#waxText-${uid})`}
        className="font-calligraphy"
        style={{
          fontSize: `${fontSize}px`,
          fontWeight: 400,
          textShadow: "0 1.5px 2px rgba(20, 3, 6, 0.9)",
        }}
      >
        {cleanMonogram}
      </text>
    </svg>
  );
}

/**
 * Fine-art Golden Hour oil painting inside the olive envelope liner.
 */
export function EnvelopeLinerArt({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-[#42492A] ${className}`}>
      <Image
        src="/images/golden-hour-painting.jpg"
        alt="Golden Hour painting liner"
        fill
        sizes="(max-width: 640px) 90vw, 460px"
        className="object-cover object-center brightness-[0.94] contrast-[1.04]"
        priority
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/28"
      />
    </div>
  );
}

interface FloralBouquetSvgProps {
  variant: "envelope-left" | "envelope-right" | "polaroid-cluster";
  className?: string;
}

const FLORAL_ASSETS: Record<
  FloralBouquetSvgProps["variant"],
  { src: string; alt: string; width: number; height: number }
> = {
  "envelope-left": {
    src: "/images/floral-left.png",
    alt: "Cụm hoa thược dược burgundy và dền rủ",
    width: 638,
    height: 826,
  },
  "envelope-right": {
    src: "/images/floral-right.png",
    alt: "Cụm hoa rum kem và hồng cổ điển",
    width: 466,
    height: 934,
  },
  "polaroid-cluster": {
    src: "/images/floral-polaroid.png",
    alt: "Cụm hoa rum tím đậm và dền xanh",
    width: 688,
    height: 969,
  },
};

/**
 * Photorealistic studio flat-lay floral cutouts (with transparent alpha)
 * matching the exact burgundy calla lily, dahlia, dusty rose, hydrangea & amaranthus palette.
 */
export function FloralBouquetSvg({
  variant,
  className = "",
}: FloralBouquetSvgProps) {
  const asset = FLORAL_ASSETS[variant];
  return (
    <Image
      src={asset.src}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      sizes="(max-width: 640px) 160px, 220px"
      className={`h-auto w-full select-none object-contain ${className}`}
      style={{
        filter: "drop-shadow(0 12px 16px rgba(24, 20, 14, 0.28))",
      }}
    />
  );
}

export function StationeryCrestSvg({
  variant = "accepted",
  className = "",
}: {
  variant?: "accepted" | "considering";
  className?: string;
}) {
  const isAccepted = variant === "accepted";
  const strokeColor = isAccepted ? "#611724" : "#555F38";
  const accentColor = "#C9B282";

  return (
    <svg
      width="74"
      height="54"
      viewBox="0 0 74 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M32 42C20 38 12 28 12 14"
        stroke={strokeColor}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M18 33C11 30 9 22 14 17C19 21 20 28 18 33Z" fill={strokeColor} fillOpacity="0.22" stroke={strokeColor} strokeWidth="0.9" />
      <path d="M24 39C18 38 14 33 16 28C21 29 24 34 24 39Z" fill={strokeColor} fillOpacity="0.22" stroke={strokeColor} strokeWidth="0.9" />
      <path d="M13 22C8 18 8 11 13 8C16 12 16 18 13 22Z" fill={strokeColor} fillOpacity="0.22" stroke={strokeColor} strokeWidth="0.9" />

      <path
        d="M42 42C54 38 62 28 62 14"
        stroke={strokeColor}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M56 33C63 30 65 22 60 17C55 21 54 28 56 33Z" fill={strokeColor} fillOpacity="0.22" stroke={strokeColor} strokeWidth="0.9" />
      <path d="M50 39C56 38 60 33 58 28C53 29 50 34 50 39Z" fill={strokeColor} fillOpacity="0.22" stroke={strokeColor} strokeWidth="0.9" />
      <path d="M61 22C66 18 66 11 61 8C58 12 58 18 61 22Z" fill={strokeColor} fillOpacity="0.22" stroke={strokeColor} strokeWidth="0.9" />

      <circle
        cx="37"
        cy="26"
        r="13"
        fill={isAccepted ? "#611724" : "#F5F1E9"}
        stroke={accentColor}
        strokeWidth="1.2"
      />
      {isAccepted ? (
        <path
          d="M31.5 26.2L35.2 29.8L43 21.8"
          stroke="#FBF8F1"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M37 18.5V33.5M30 26H44"
          stroke="#555F38"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
      )}
    </svg>
  );
}
