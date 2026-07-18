import React from "react";
import { HeroMandala } from "@/components/BackgroundMandala";

/**
 * Tibetan syllables of Om Mani Padme Hum arranged in a spinning circle.
 * Each syllable is positioned along a circular path using SVG <text> on a <textPath>.
 */
const MANTRA_SYLLABLES = ["ༀ", "མ", "ཎི", "པ", "དྨེ", "ཧཱུྃ"];

export function TibetanMantraRing({
  className = "",
  radius = 68,
  repeats = 1,
  fontSize = 10,
}: {
  className?: string;
  radius?: number;
  repeats?: number;
  fontSize?: number;
}) {
  // Join the syllables with a separator, repeated the specified number of times.
  const mantraString = Array(repeats).fill(MANTRA_SYLLABLES.join(" ")).join("  •  ");
  // Calculate circumference to evenly distribute the text along the path
  const circumference = 2 * Math.PI * radius;

  return (
    <svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg" className={className} style={{ overflow: 'visible' }}>
      <defs>
        {/* A perfect circle path for textPath. We start at top (0, -radius). */}
        <path
          id={`mantra-circle-${radius}`}
          d={`M 0,-${radius} A ${radius},${radius} 0 1,1 0,${radius} A ${radius},${radius} 0 1,1 0,-${radius}`}
          fill="none"
        />
      </defs>

      <text
        fill="currentColor"
        fontSize={fontSize}
        fontFamily="'Noto Sans Tibetan', 'Tibetan Machine Uni', serif"
        opacity="0.9"
        style={{ textShadow: "0 0 6px hsl(42, 80%, 65%)" }}
      >
        <textPath 
          href={`#mantra-circle-${radius}`} 
          startOffset="1%" 
          textLength={circumference * 0.98} 
          lengthAdjust="spacing"
        >
          {mantraString}
        </textPath>
      </text>
    </svg>
  );
}

/** Delicate hair-thin outer ring with tick marks */
function OuterRing({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="0" cy="0" r="96" fill="none" stroke="currentColor" strokeWidth="0.15" opacity="0.4" />
      <circle cx="0" cy="0" r="93" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.6" />
      {Array.from({ length: 120 }).map((_, i) => {
        const angle = (i * 360) / 120;
        const rad = (angle * Math.PI) / 180;
        const inner = 91;
        const outer = i % 3 === 0 ? 96 : 94;
        return (
          <line
            key={i}
            x1={inner * Math.sin(rad)}
            y1={-inner * Math.cos(rad)}
            x2={outer * Math.sin(rad)}
            y2={-outer * Math.cos(rad)}
            stroke="currentColor"
            strokeWidth={i % 3 === 0 ? 0.35 : 0.15}
            opacity={i % 3 === 0 ? 0.7 : 0.35}
          />
        );
      })}
    </svg>
  );
}

/** Inner celestial vista — mountains and radiant sun at the mandala core */
function InnerVista() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* Radiant sun core */}
      <div
        className="absolute w-[18vmin] h-[18vmin] rounded-full animate-sun-pulse"
        style={{
          background:
            "radial-gradient(circle, hsl(45 100% 92%) 0%, hsl(42 90% 78%) 25%, hsl(38 70% 65% / 0.5) 50%, transparent 72%)",
          boxShadow: "0 0 60px 20px hsl(42 80% 75% / 0.35), 0 0 120px 40px hsl(38 60% 70% / 0.15)",
        }}
      />

      {/* Mountain silhouette inside the portal */}
      <svg
        viewBox="0 0 200 120"
        className="absolute w-[28vmin] h-[16vmin] opacity-60"
        style={{ top: "38%", transform: "translateY(-50%)" }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="mountainGrad" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="hsl(36, 25%, 88%)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(36, 15%, 75%)" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path
          d="M 0 120 L 30 55 L 55 80 L 85 35 L 115 70 L 145 25 L 175 60 L 200 45 L 200 120 Z"
          fill="url(#mountainGrad)"
        />
        {/* Soft cloud wisps */}
        <ellipse cx="60" cy="50" rx="25" ry="8" fill="white" opacity="0.35" />
        <ellipse cx="130" cy="45" rx="30" ry="10" fill="white" opacity="0.3" />
      </svg>
    </div>
  );
}

/** Scattered sparkle dots embedded in the rings */
function Sparkles({ count = 24 }: { count?: number }) {
  const dots = React.useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: 15 + Math.random() * 70,
        top: 8 + Math.random() * 55,
        size: 1 + Math.random() * 2,
        delay: Math.random() * 4,
        duration: 2 + Math.random() * 3,
      })),
    [count],
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {dots.map((d) => (
        <div
          key={d.id}
          className="absolute rounded-full bg-[hsl(42,80%,75%)] animate-sparkle"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.duration}s`,
            boxShadow: "0 0 4px 1px hsl(42 80% 75% / 0.6)",
          }}
        />
      ))}
    </div>
  );
}

/** Light beam path from the meditating figure up to the mandala core */
function LightPath() {
  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
      style={{
        bottom: "28%",
        width: "6vmin",
        height: "32%",
        background:
          "linear-gradient(to top, transparent 0%, hsl(42 70% 85% / 0.08) 20%, hsl(42 80% 88% / 0.18) 50%, hsl(45 90% 92% / 0.28) 80%, hsl(45 100% 95% / 0.35) 100%)",
        clipPath: "polygon(35% 100%, 65% 100%, 80% 0%, 20% 0%)",
        filter: "blur(1px)",
      }}
    />
  );
}

/**
 * The spinning nirvana portal — concentric mandala rings
 * rotating at different speeds, filling the upper portion of the hero.
 */
export function SpinningNirvana() {
  return (
    <div className="absolute inset-x-0 top-0 h-[62%] flex items-start justify-center pointer-events-none overflow-hidden">
      {/* Ethereal mist wash behind the portal */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 50% at 50% 42%, hsl(36 30% 94% / 0.9) 0%, hsl(36 20% 96% / 0.4) 45%, transparent 75%)",
        }}
      />

      <Sparkles count={32} />
      <LightPath />

      {/* Portal container — positioned in upper center */}
      <div className="relative w-full max-w-[95vmin] aspect-square mt-[-2vmin]" style={{ height: "auto" }}>
        
        {/* ── Tibetan Mantra Ring — ABSOLUTE OUTERMOST ── */}
        <div className="absolute inset-0 animate-mantra-spin opacity-[0.75]">
          <TibetanMantraRing className="w-full h-full text-[hsl(36,55%,38%)]" radius={97} repeats={5} fontSize={5.5} />
        </div>

        {/* Outermost delicate ring — slowest */}
        <div className="absolute inset-0 animate-spin-slow opacity-[0.14]">
          <OuterRing className="w-full h-full text-[hsl(36,40%,55%)]" />
        </div>

        {/* Layer 1 — large outer mandala, slow clockwise */}
        <div className="absolute inset-[4%] animate-spin-slow opacity-[0.16]">
          <HeroMandala className="w-full h-full text-[hsl(36,35%,50%)] stroke-current fill-current" />
        </div>

        {/* Layer 2 — counter-clockwise, medium */}
        <div className="absolute inset-[12%] animate-spin-reverse opacity-[0.22]">
          <HeroMandala className="w-full h-full text-[hsl(38,40%,48%)] stroke-current fill-current" />
        </div>

        {/* Layer 3 — forward, offset angle */}
        <div
          className="absolute inset-[22%] animate-spin-medium opacity-[0.28]"
          style={{ rotate: "22.5deg" }}
        >
          <HeroMandala className="w-full h-full text-[hsl(36,45%,45%)] stroke-current fill-current" />
        </div>

        {/* Layer 4 — inner, fastest counter */}
        <div className="absolute inset-[32%] animate-spin-rev-medium opacity-[0.35]">
          <HeroMandala className="w-full h-full text-[hsl(38,50%,42%)] stroke-current fill-current" />
        </div>

        {/* Innermost fine ring */}
        <div className="absolute inset-[42%] animate-spin-fast opacity-[0.4]">
          <HeroMandala className="w-full h-full text-[hsl(36,55%,40%)] stroke-current fill-current" />
        </div>

        {/* Pulse rings */}
        <div className="absolute inset-[8%] rounded-full border border-[hsl(36,30%,70%/0.2)] animate-pulse-ring" />
        <div
          className="absolute inset-[18%] rounded-full border border-[hsl(36,30%,70%/0.15)] animate-pulse-ring"
          style={{ animationDelay: "2s" }}
        />

        <InnerVista />
      </div>
    </div>
  );
}
