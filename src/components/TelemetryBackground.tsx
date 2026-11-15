import React from 'react';

/**
 * Force‑rendered telemetry background.
 * This component renders a full‑screen fixed SVG with large glowing circles
 * and simple gear shapes. Tailwind utilities are used for sizing, colors and
 * animation. The opacity is set to 30% so the effect is immediately visible.
 */
export default function TelemetryBackground() {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden opacity-30">
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Glowing circles */}
        <circle cx="250" cy="250" r="200" fill="#fb923c" className="animate-spin opacity-70" />
        <circle cx="750" cy="750" r="200" fill="#f43f5e" className="animate-spin opacity-70" />
        {/* Simple gear shape – eight teeth */}
        <g fill="none" stroke="#fb923c" strokeWidth="20" className="animate-spin">
          <path d="M500 400 L500 300 M500 700 L500 800 M400 500 L300 500 M700 500 L800 500" />
          <circle cx="500" cy="500" r="100" />
        </g>
        {/* Additional gear with opposite colour */}
        <g fill="none" stroke="#f43f5e" strokeWidth="12" className="animate-spin" transform="rotate(45 500 500)">
          <path d="M500 350 L500 250 M500 750 L500 850 M350 500 L250 500 M750 500 L850 500" />
          <circle cx="500" cy="500" r="70" />
        </g>
      </svg>
    </div>
  );
}
