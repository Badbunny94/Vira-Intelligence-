import React from 'react';

export default function EngineDiagnosticVisual() {
  return (
    <div className="relative w-full h-[450px] flex items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#07090f]/80 shadow-2xl backdrop-blur-3xl group">
      {/* Background Circular Telemetry Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.15)_0%,rgba(239,68,68,0.08)_40%,transparent_70%)] pointer-events-none" />

      {/* Outer Telemetry Radial Rings */}
      <div className="absolute w-[360px] h-[360px] rounded-full border border-blue-500/20 animate-[spin_40s_linear_infinite] border-dashed" />
      <div className="absolute w-[300px] h-[300px] rounded-full border border-red-500/20 animate-[spin_25s_linear_infinite_reverse]" />

      <svg className="w-[380px] h-[380px] relative z-10" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cobalt-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="crimson-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <linearGradient id="gold-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Engine Block Base (Gunmetal Silhouette) */}
        <rect x="120" y="140" width="160" height="150" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="2" />
        <path d="M 120 180 L 280 180 M 120 220 L 280 220 M 120 260 L 280 260" stroke="#0f172a" strokeWidth="2" />

        {/* Reciprocating Pistons */}
        <g className="animate-[pulse_1.5s_infinite_ease-in-out]">
          {/* Piston 1 */}
          <rect x="140" y="160" width="30" height="45" rx="4" fill="url(#cobalt-grad)" stroke="#60a5fa" strokeWidth="1" />
          <line x1="155" y1="205" x2="155" y2="245" stroke="#94a3b8" strokeWidth="4" />
          {/* Piston 2 */}
          <rect x="230" y="175" width="30" height="45" rx="4" fill="url(#crimson-grad)" stroke="#f87171" strokeWidth="1" />
          <line x1="245" y1="220" x2="245" y2="255" stroke="#94a3b8" strokeWidth="4" />
        </g>

        {/* Timing Camshaft Gears (Meshing) */}
        <g className="animate-[spin_12s_linear_infinite]" style={{ transformOrigin: '150px 100px' }}>
          <circle cx="150" cy="100" r="35" stroke="url(#gold-grad)" strokeWidth="4" strokeDasharray="8 4" fill="#0f172a" />
          <circle cx="150" cy="100" r="10" fill="#f59e0b" />
        </g>
        <g className="animate-[spin_12s_linear_infinite_reverse]" style={{ transformOrigin: '250px 100px' }}>
          <circle cx="250" cy="100" r="35" stroke="url(#gold-grad)" strokeWidth="4" strokeDasharray="8 4" fill="#0f172a" />
          <circle cx="250" cy="100" r="10" fill="#f59e0b" />
        </g>
        {/* Timing Belt */}
        <path d="M 150 65 L 250 65 M 150 135 L 250 135" stroke="#475569" strokeWidth="3" strokeDasharray="6 3" />

        {/* OBD-II Diagnostic Sensor Pathways (Glowing Cables) */}
        <path d="M 50 200 C 90 200, 100 150, 140 150" stroke="#3b82f6" strokeWidth="2.5" fill="none" filter="url(#glow-blue)" />
        <circle cx="50" cy="200" r="5" fill="#3b82f6" className="animate-ping" />

        <path d="M 350 220 C 310 220, 300 270, 260 270" stroke="#ef4444" strokeWidth="2.5" fill="none" />
        <circle cx="350" cy="220" r="5" fill="#ef4444" className="animate-ping" />

        {/* Real-time Telemetry Data Nodes */}
        <g className="font-mono" fontSize="9" fill="#94a3b8">
          <text x="35" y="190" fill="#60a5fa">RPM: 3,450</text>
          <text x="330" y="240" fill="#f87171">ECU: OK</text>
          <text x="175" y="320" fill="#f59e0b">CAM_POS: 12.4°</text>
        </g>
      </svg>

      {/* Subtle Overlay Badge */}
      <div className="absolute bottom-4 right-4 bg-[#0d111a]/90 border border-white/10 px-3 py-1.5 rounded-full flex items-center gap-2 font-mono text-[10px] text-zinc-400">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        CAN-BUS TELEMETRY LIVE
      </div>
    </div>
  );
}