import React from "react";
import { MeditatingFigure } from "@/components/MeditatingFigure";

/**
 * Calm reflective water surface at the bottom of the hero.
 * The meditating figure sits on the water with a mirrored reflection below.
 */
export function ReflectiveWater() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none overflow-hidden">
      {/* Water body gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, hsl(210 25% 88% / 0) 0%, hsl(210 20% 86% / 0.35) 18%, hsl(210 22% 82% / 0.55) 45%, hsl(210 18% 78% / 0.65) 100%)",
        }}
      />

      {/* Subtle ripple texture */}
      <div className="absolute inset-0 opacity-30 animate-water-shimmer">
        <svg className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="ripples" x="0" y="0" width="120" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 0 12 Q 30 8 60 12 Q 90 16 120 12"
                fill="none"
                stroke="hsl(210, 30%, 75%)"
                strokeWidth="0.5"
                opacity="0.5"
              />
              <path
                d="M 0 18 Q 30 14 60 18 Q 90 22 120 18"
                fill="none"
                stroke="hsl(210, 25%, 80%)"
                strokeWidth="0.3"
                opacity="0.35"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ripples)" />
        </svg>
      </div>

      {/* Horizon shimmer line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 10%, hsl(42 60% 85% / 0.4) 50%, transparent 90%)",
        }}
      />

      {/* Figure + reflection container */}
      <div className="absolute bottom-[2%] left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
        {/* Main figure — gazing upward at the spinning nirvana */}
        <div className="relative w-[clamp(90px,16vmin,180px)] animate-figure-breathe">
          <MeditatingFigure className="w-full h-auto drop-shadow-[0_4px_20px_hsl(36_30%_70%/0.3)]" />
        </div>

        {/* Reflection — flipped, faded */}
        <div
          className="relative w-[clamp(90px,16vmin,180px)] -mt-1 opacity-[0.25]"
          style={{
            transform: "scaleY(-1)",
            maskImage: "linear-gradient(to bottom, black 0%, transparent 70%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 70%)",
          }}
        >
          <MeditatingFigure className="w-full h-auto" />
        </div>
      </div>

      {/* Scattered light glints on water surface */}
      {[
        { left: "25%", bottom: "30%", delay: "0s" },
        { left: "42%", bottom: "22%", delay: "1.2s" },
        { left: "58%", bottom: "28%", delay: "0.6s" },
        { left: "72%", bottom: "18%", delay: "1.8s" },
      ].map((g, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-white animate-sparkle"
          style={{
            left: g.left,
            bottom: g.bottom,
            animationDelay: g.delay,
            boxShadow: "0 0 6px 2px hsl(210 40% 90% / 0.5)",
          }}
        />
      ))}
    </div>
  );
}
