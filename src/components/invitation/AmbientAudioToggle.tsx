"use client";

import { Volume2, VolumeX } from "lucide-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface AmbientAudioHandle {
  startIfIdle: () => void;
}

const AUDIO_SRC = "/audio/golden-hour-piano.m4a";

export const AmbientAudioToggle = forwardRef<AmbientAudioHandle>(
  function AmbientAudioToggle(_props, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const userPausedRef = useRef(false);
    const [isPlaying, setIsPlaying] = useState(false);

    const attemptPlay = useCallback(async (): Promise<boolean> => {
      const audio = audioRef.current;
      if (!audio || userPausedRef.current) return false;
      audio.volume = 0.75;
      try {
        await audio.play();
        return true;
      } catch {
        return false;
      }
    }, []);

    useEffect(() => {
      let cleanedUp = false;

      const detachUnlock = () => {
        window.removeEventListener("pointerdown", handleFirstGesture, true);
        window.removeEventListener("keydown", handleFirstGesture, true);
      };

      const handleFirstGesture = (event: Event) => {
        if (cleanedUp || userPausedRef.current) {
          detachUnlock();
          return;
        }
        // Let the toggle button's own click handler manage play/pause without double-toggling
        if (
          event.target instanceof Node &&
          buttonRef.current?.contains(event.target)
        ) {
          return;
        }
        detachUnlock();
        void attemptPlay();
      };

      void attemptPlay().then((started) => {
        if (!started && !cleanedUp && !userPausedRef.current) {
          window.addEventListener("pointerdown", handleFirstGesture, {
            capture: true,
            passive: true,
          });
          window.addEventListener("keydown", handleFirstGesture, {
            capture: true,
            passive: true,
          });
        }
      });

      return () => {
        cleanedUp = true;
        detachUnlock();
      };
    }, [attemptPlay]);

    useImperativeHandle(
      ref,
      () => ({
        startIfIdle: () => {
          if (userPausedRef.current) return;
          const audio = audioRef.current;
          if (audio && audio.paused) {
            void attemptPlay();
          }
        },
      }),
      [attemptPlay]
    );

    const handleToggle = () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (!audio.paused) {
        userPausedRef.current = true;
        audio.pause();
      } else {
        userPausedRef.current = false;
        void attemptPlay();
      }
    };

    return (
      <>
        <audio
          ref={audioRef}
          src={AUDIO_SRC}
          autoPlay
          loop
          preload="auto"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        <button
          ref={buttonRef}
          type="button"
          onClick={handleToggle}
          aria-label={isPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
          aria-pressed={isPlaying}
          className="fixed right-4 top-4 z-50 inline-flex cursor-pointer items-center gap-2 rounded-[3px] border border-[#C9B282]/65 bg-[#FBF8F1]/92 px-3 py-1.5 text-[11px] font-medium tracking-wider text-[#3A432C] shadow-[0_6px_16px_-8px_rgba(30,34,21,0.24)] backdrop-blur-sm transition-colors duration-200 hover:border-[#611724]/45 hover:text-[#611724] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#611724]/40"
        >
          {isPlaying ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#611724]" />
              <span className="font-editorial italic text-xs hidden sm:inline">
                Tắt nhạc
              </span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-[#555F38]" />
              <span className="font-editorial italic text-xs hidden sm:inline">
                Bật nhạc
              </span>
            </>
          )}
        </button>
      </>
    );
  }
);
