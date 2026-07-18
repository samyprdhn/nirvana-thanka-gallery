import React from "react";

/** Generates N evenly-spaced rotations of a <path> around the origin */
function Radial({ n, d, strokeWidth = 0.4, fill = "none", stroke = "currentColor" }: {
  n: number; d: string; strokeWidth?: number; fill?: string; stroke?: string;
}) {
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={d} transform={`rotate(${i * (360 / n)})`} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      ))}
    </g>
  );
}

function Ring({ r, strokeWidth = 0.4 }: { r: number; strokeWidth?: number }) {
  return <circle cx="0" cy="0" r={r} fill="none" stroke="currentColor" strokeWidth={strokeWidth} />;
}

function Dots({ n, r, dotR = 0.8, fill = "currentColor" }: { n: number; r: number; dotR?: number; fill?: string }) {
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const angle = (i * 360) / n;
        const rad = (angle * Math.PI) / 180;
        return <circle key={i} cx={r * Math.sin(rad)} cy={-r * Math.cos(rad)} r={dotR} fill={fill} />;
      })}
    </g>
  );
}

export function HeroMandala({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg" className={className}>

      {/* ─── OUTERMOST RING + FINE MARKS ─── */}
      <g>
        <Ring r={94} strokeWidth={0.25} />
        <Ring r={91} strokeWidth={0.8} />
        <Dots n={72} r={92.5} dotR={0.35} />
      </g>

      {/* ─── OUTER POINTED PETALS (96) ─── */}
      <Radial n={96} d="M 0 -91 Q 0.8 -87 0 -83 Q -0.8 -87 0 -91" strokeWidth={0.25} />

      {/* ─── LARGE FLAME PETALS (24) ─── */}
      <Radial
        n={24}
        d="M 0 -88 C 5 -80 5 -70 0 -64 C -5 -70 -5 -80 0 -88"
        strokeWidth={0.35}
      />

      {/* ─── OUTER LOTUS RING ─── */}
      <Ring r={78} strokeWidth={0.5} />
      <Radial n={48} d="M 0 -78 Q 1.5 -73 0 -68 Q -1.5 -73 0 -78" strokeWidth={0.3} />

      {/* ─── LARGE LOTUS PETALS (16) ─── */}
      <Radial
        n={16}
        d="M 0 -76 C 12 -62 12 -44 0 -38 C -12 -44 -12 -62 0 -76"
        strokeWidth={0.45}
      />

      {/* ─── MEDIUM RING PAIR ─── */}
      <Ring r={64} strokeWidth={0.3} />
      <Ring r={62} strokeWidth={0.7} />
      <Dots n={64} r={63} dotR={0.45} />

      {/* ─── VAJRA TIPS (8) ─── */}
      <Radial
        n={8}
        d="M 0 -62 L 2.5 -55 L 0 -50 L -2.5 -55 Z"
        fill="currentColor"
        stroke="none"
        strokeWidth={0}
      />

      {/* ─── MID-LARGE LOTUS PETALS (24) ─── */}
      <Radial
        n={24}
        d="M 0 -60 C 7 -50 7 -38 0 -32 C -7 -38 -7 -50 0 -60"
        strokeWidth={0.4}
      />

      {/* ─── SQUARE PALACE WALLS ─── */}
      <rect x="-42" y="-42" width="84" height="84" fill="none" stroke="currentColor" strokeWidth={0.7} />
      <rect x="-38" y="-38" width="76" height="76" fill="none" stroke="currentColor" strokeWidth={0.3} />

      {/* ─── PALACE GATES (4 cardinal directions) ─── */}
      {[0, 90, 180, 270].map(angle => (
        <g key={angle} transform={`rotate(${angle})`}>
          <rect x="-7" y="-49" width="14" height="7" fill="none" stroke="currentColor" strokeWidth={0.5} />
          <rect x="-5" y="-49" width="10" height="5" fill="none" stroke="currentColor" strokeWidth={0.3} />
          <line x1="-7" y1="-46" x2="7" y2="-46" stroke="currentColor" strokeWidth={0.3} />
        </g>
      ))}

      {/* ─── INNER RING PAIR ─── */}
      <Ring r={30} strokeWidth={0.7} />
      <Ring r={28} strokeWidth={0.3} />
      <Dots n={32} r={29} dotR={0.5} />

      {/* ─── INNER 8-PETAL LOTUS ─── */}
      <Radial
        n={8}
        d="M 0 -28 C 9 -18 9 -6 0 0 C -9 -6 -9 -18 0 -28"
        strokeWidth={0.5}
      />

      {/* ─── INNER 8-PETAL LOTUS (offset 22.5°) ─── */}
      <g transform="rotate(22.5)">
        <Radial
          n={8}
          d="M 0 -26 C 7 -18 7 -8 0 -3 C -7 -8 -7 -18 0 -26"
          strokeWidth={0.35}
        />
      </g>

      {/* ─── SEED SYLLABLE RING ─── */}
      <Ring r={12} strokeWidth={0.6} />
      <Ring r={10} strokeWidth={0.25} />
      <Dots n={16} r={11} dotR={0.4} />

      {/* ─── TIBETAN MANTRA — OM MANI PADME HUM (inner ring) ─── */}
      <g>
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0"
          to="360"
          dur="35s"
          repeatCount="indefinite"
        />
        <defs>
          <path
            id="bg-mantra-inner"
            d="M 0,-20 A 20,20 0 1,1 0,20 A 20,20 0 1,1 0,-20"
            fill="none"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="4.5"
          fontFamily="'Noto Sans Tibetan', serif"
          opacity="0.7"
        >
          <textPath href="#bg-mantra-inner" startOffset="0%" textLength={2 * Math.PI * 20 * 0.98} lengthAdjust="spacing">
            {Array(1).fill(["ༀ", "མ", "ཎི", "པ", "དྨེ", "ཧཱུྃ"].join(" ")).join(" • ")}
          </textPath>
        </text>
      </g>

      {/* ─── TIBETAN MANTRA — OM MANI PADME HUM (outer ring) ─── */}
      <g>
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0"
          to="-360"
          dur="50s"
          repeatCount="indefinite"
        />
        <defs>
          <path
            id="bg-mantra-outer"
            d="M 0,-55 A 55,55 0 1,1 0,55 A 55,55 0 1,1 0,-55"
            fill="none"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="5.5"
          fontFamily="'Noto Sans Tibetan', serif"
          opacity="0.55"
        >
          <textPath href="#bg-mantra-outer" startOffset="0%" textLength={2 * Math.PI * 55 * 0.98} lengthAdjust="spacing">
            {Array(2).fill(["ༀ", "མ", "ཎི", "པ", "དྨེ", "ཧཱུྃ"].join(" ")).join(" • ")}
          </textPath>
        </text>
      </g>

      {/* ─── INNER STAR (8-pointed) ─── */}
      <Radial
        n={8}
        d="M 0 -10 L 1.8 -3.5 L 8 0 L 1.8 3.5 L 0 10 L -1.8 3.5 L -8 0 L -1.8 -3.5 Z"
        fill="none"
        strokeWidth={0.35}
      />

      {/* ─── INNERMOST LOTUS (tiny, 8 petal) ─── */}
      <Radial
        n={8}
        d="M 0 -8 C 3 -5 3 -1 0 1 C -3 -1 -3 -5 0 -8"
        strokeWidth={0.3}
      />

      {/* ─── CENTER ─── */}
      <circle cx="0" cy="0" r="3.5" fill="none" stroke="currentColor" strokeWidth={0.6} />
      <circle cx="0" cy="0" r="1.5" fill="currentColor" />
      <Dots n={8} r={5.5} dotR={0.4} />

    </svg>
  );
}

/**
 * Background watermark mandala — fixed, very faint, behind everything
 */
export function BackgroundMandala() {
  return (
    <div className="fixed inset-0 flex items-center justify-center -z-10 pointer-events-none overflow-hidden">
      <div className="w-[110vmin] h-[110vmin] opacity-[0.035] animate-spin-slow">
        <HeroMandala className="w-full h-full text-foreground stroke-current fill-current" />
      </div>
    </div>
  );
}