"use client";

import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { InvitationData } from "@/lib/types";
import { useIsMounted } from "@/lib/use-is-mounted";
import {
  AmbientAudioToggle,
  type AmbientAudioHandle,
} from "./AmbientAudioToggle";
import { EnvelopeStage } from "./EnvelopeStage";
import { RsvpCard } from "./RsvpCard";
import { StationeryCollage } from "./StationeryCollage";
import { PaperGrainOverlay } from "./VintageArtwork";

interface InvitationExperienceProps {
  invitation: InvitationData;
  guestName: string;
}

export function InvitationExperience({
  invitation,
  guestName,
}: InvitationExperienceProps) {
  const isMounted = useIsMounted();
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<"closed" | "opening" | "opened">("closed");
  const openTimerRef = useRef<number | null>(null);
  const audioRef = useRef<AmbientAudioHandle | null>(null);

  const handleOpenEnvelope = () => {
    if (phase !== "closed") return;
    audioRef.current?.startIfIdle();
    setPhase("opening");
    const delayMs = prefersReducedMotion ? 320 : 1320;
    openTimerRef.current = window.setTimeout(() => {
      setPhase("opened");
    }, delayMs);
  };

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full bg-[#F5F1E9] text-[#23281B]">
        <PaperGrainOverlay />
        <AmbientAudioToggle ref={audioRef} />

        <AnimatePresence mode="wait">
          {phase !== "opened" ? (
            <EnvelopeStage
              key="envelope"
              headerLabel={invitation.headerLabel}
              eventTitle={invitation.eventTitle}
              monogram={invitation.monogram}
              guestName={guestName}
              phase={phase}
              onOpen={handleOpenEnvelope}
            />
          ) : (
            <motion.main
              key="collage"
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-16 pt-8 sm:px-6 sm:pt-12"
            >
              <StationeryCollage invitation={invitation} />
              <RsvpCard
                monogram={invitation.monogram}
                initialGuestName={guestName}
              />
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
