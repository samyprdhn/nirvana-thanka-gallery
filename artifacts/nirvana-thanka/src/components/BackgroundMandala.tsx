import React from "react";

export function BackgroundMandala() {
  return (
    <div className="fixed inset-0 flex items-center justify-center -z-10 pointer-events-none opacity-[0.04] overflow-hidden">
      <div className="w-[120vmin] h-[120vmin] animate-spin-slow">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full fill-current text-foreground stroke-current">
          {/* Outer Ring */}
          <circle cx="50" cy="50" r="48" fill="none" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="46" fill="none" strokeWidth="1" />
          
          {/* Petals 1 */}
          <g transform="translate(50 50)">
            {Array.from({ length: 32 }).map((_, i) => (
              <path
                key={`petal1-${i}`}
                d="M 0 -46 Q 3 -42 0 -38 Q -3 -42 0 -46"
                transform={`rotate(${i * (360 / 32)})`}
                fill="none"
                strokeWidth="0.5"
              />
            ))}
          </g>

          <circle cx="50" cy="50" r="36" fill="none" strokeWidth="0.5" />
          
          {/* Lotus Petals */}
          <g transform="translate(50 50)">
            {Array.from({ length: 16 }).map((_, i) => (
              <path
                key={`lotus-${i}`}
                d="M 0 -36 C 8 -26 8 -16 0 -12 C -8 -16 -8 -26 0 -36"
                transform={`rotate(${i * (360 / 16)})`}
                fill="none"
                strokeWidth="0.5"
              />
            ))}
          </g>

          <circle cx="50" cy="50" r="12" fill="none" strokeWidth="1" />
          
          {/* Inner Star */}
          <g transform="translate(50 50)">
            {Array.from({ length: 8 }).map((_, i) => (
              <polygon
                key={`star-${i}`}
                points="0,-12 3,-4 12,0 3,4 0,12 -3,4 -12,0 -3,-4"
                transform={`rotate(${i * (360 / 8)})`}
                fill="none"
                strokeWidth="0.25"
              />
            ))}
          </g>

          {/* Center Dot */}
          <circle cx="50" cy="50" r="2" fill="currentColor" />
          <circle cx="50" cy="50" r="4" fill="none" strokeWidth="0.5" />
        </svg>
      </div>
    </div>
  );
}