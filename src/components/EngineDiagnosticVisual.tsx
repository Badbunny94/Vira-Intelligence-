import React from 'react';

/**
 * EngineDiagnosticVisual — rich dark mechanical engine & OBD-II diagnostic illustration.
 *
 * Deep obsidian/gunmetal canvas with multi-stop SVG gradients for brushed steel,
 * dark titanium, cobalt blue (#2563eb), crimson red (#ef4444), and warm gold (#f59e0b).
 *
 * Visual anatomy (left → right):
 *  · OBD-II port + CAN-bus signal trace
 *  · Intake manifold plenum with throttle body
 *  · DOHC cylinder head with dual meshing cam sprockets
 *  · Four reciprocating pistons, connecting rods, crankshaft main journals
 *  · Exhaust manifold + turbocharger snail housing with wastegate
 *  · Circular telemetry pedestal underneath the block
 *  · Concentric diagnostic signal rings in the background
 */
export default function EngineDiagnosticVisual() {
  return (
    <div className="relative w-full h-[520px] flex items-center justify-center overflow-hidden rounded-3xl border border-white/10 shadow-2xl"
      style={{ background: 'radial-gradient(ellipse at 50% 40%, #0e1525 0%, #080c16 60%, #050810 100%)' }}>

      {/* Ambient glow — deep and restrained */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[8%] left-[15%] w-[260px] h-[260px] rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute bottom-[12%] right-[10%] w-[200px] h-[200px] rounded-full opacity-[0.06]"
          style={{ background: 'radial-gradient(circle, #ef4444 0%, transparent 70%)', filter: 'blur(70px)' }} />
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(circle, #f59e0b 0%, transparent 70%)', filter: 'blur(90px)' }} />
      </div>

      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 820 520">
        <defs>
          {/* ── Core brand gradients ── */}
          <linearGradient id="edv-cobalt" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="edv-cobalt-h" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="edv-crimson" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <linearGradient id="edv-crimson-h" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
          <linearGradient id="edv-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="edv-gunmetal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3a4a5e" />
            <stop offset="40%" stopColor="#1e2d3d" />
            <stop offset="100%" stopColor="#0d1825" />
          </linearGradient>
          <linearGradient id="edv-titanium" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4a5568" />
            <stop offset="50%" stopColor="#2d3748" />
            <stop offset="100%" stopColor="#1a202c" />
          </linearGradient>
          <linearGradient id="edv-manifold-intake" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1a2744" />
            <stop offset="100%" stopColor="#0d1825" />
          </linearGradient>
          <linearGradient id="edv-manifold-exhaust" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3d1515" />
            <stop offset="100%" stopColor="#1a0a0a" />
          </linearGradient>
          <linearGradient id="edv-pedestal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1a2744" />
            <stop offset="100%" stopColor="#080c16" />
          </linearGradient>

          {/* ── Glow filters ── */}
          <filter id="edv-glow-blue" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="edv-glow-red" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="edv-glow-gold" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="edv-shadow-deep" x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#000" floodOpacity="0.7" />
          </filter>
          <filter id="edv-shadow-light" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor="#000" floodOpacity="0.5" />
          </filter>

          {/* Brushed-metal radial for engine block face */}
          <radialGradient id="edv-block-face" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#2d3e50" />
            <stop offset="60%" stopColor="#151f2e" />
            <stop offset="100%" stopColor="#0a1018" />
          </radialGradient>

          {/* Turbo housing spiral gradient */}
          <radialGradient id="edv-turbo-spiral" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#1a0a0a" />
            <stop offset="70%" stopColor="#0d0808" />
            <stop offset="100%" stopColor="#050303" />
          </radialGradient>
        </defs>

        {/* ==================== BACKGROUND SIGNAL RINGS ==================== */}
        <g opacity="0.28">
          <circle cx="410" cy="250" r="240" fill="none" stroke="#2563eb" strokeWidth="0.5" strokeDasharray="2 10" className="animate-[spin_70s_linear_infinite]" style={{ transformOrigin: '410px 250px' }} />
          <circle cx="410" cy="250" r="218" fill="none" stroke="#ef4444" strokeWidth="0.5" strokeDasharray="4 14" className="animate-[spin_55s_linear_infinite_reverse]" style={{ transformOrigin: '410px 250px' }} />
          <circle cx="410" cy="250" r="196" fill="none" stroke="#f59e0b" strokeWidth="0.5" strokeDasharray="1 7" className="animate-[spin_40s_linear_infinite]" style={{ transformOrigin: '410px 250px' }} />
          <circle cx="410" cy="250" r="174" fill="none" stroke="#2563eb" strokeWidth="0.7" strokeDasharray="24 12 6 12" opacity="0.4" className="animate-[spin_28s_linear_infinite_reverse]" style={{ transformOrigin: '410px 250px' }} />
          {/* Fine tick ring */}
          <circle cx="410" cy="250" r="160" fill="none" stroke="#475569" strokeWidth="0.3" strokeDasharray="1 4" opacity="0.3" />
        </g>

        {/* ==================== CIRCULAR TELEMETRY PEDESTAL ==================== */}
        <g opacity="0.85">
          {/* Outer ring */}
          <ellipse cx="410" cy="418" rx="195" ry="22" fill="none" stroke="#1e3a5f" strokeWidth="1.5" />
          <ellipse cx="410" cy="418" rx="180" ry="18" fill="url(#edv-pedestal)" stroke="#2563eb" strokeWidth="0.6" opacity="0.5" />
          {/* Inner concentric rings */}
          <ellipse cx="410" cy="418" rx="150" ry="14" fill="none" stroke="#334155" strokeWidth="0.5" opacity="0.4" />
          <ellipse cx="410" cy="418" rx="120" ry="10" fill="none" stroke="#475569" strokeWidth="0.5" opacity="0.3" />
          {/* Radial spoke lines */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
            <line key={i}
              x1={410 + 180 * Math.cos(deg * Math.PI / 180)}
              y1={418 + 18 * Math.sin(deg * Math.PI / 180)}
              x2={410 + 150 * Math.cos(deg * Math.PI / 180)}
              y2={418 + 14 * Math.sin(deg * Math.PI / 180)}
              stroke="#2563eb" strokeWidth="0.4" opacity="0.25"
            />
          ))}
          {/* Center node */}
          <circle cx="410" cy="418" r="8" fill="#0a0f18" stroke="#2563eb" strokeWidth="0.8" opacity="0.6" />
          <circle cx="410" cy="418" r="3" fill="#2563eb" opacity="0.4" className="animate-pulse" />
        </g>

        {/* ==================== ENGINE BLOCK ==================== */}
        {/* Main block — gunmetal with brushed-face gradient */}
        <rect x="210" y="155" width="380" height="230" rx="12" fill="url(#edv-block-face)" stroke="#3a4a5e" strokeWidth="1.5" filter="url(#edv-shadow-deep)" />
        {/* Surface detail — coolant passage horizontals */}
        {[200, 250, 300, 350].map((y, i) => (
          <line key={`blk-${i}`} x1="210" y1={y} x2="590" y2={y} stroke="#0d1825" strokeWidth="0.8" opacity="0.7" />
        ))}
        {/* Vertical bore dividers */}
        {[275, 355, 465, 545].map((x, i) => (
          <line key={`blkv-${i}`} x1={x} y1="155" x2={x} y2="385" stroke="#0d1825" strokeWidth="0.8" opacity="0.5" />
        ))}
        {/* Block bolt accents along top edge */}
        {[230, 295, 360, 425, 490, 555, 575].map((x, i) => (
          <circle key={`bolt-${i}`} cx={x} cy="168" r="3.5" fill="#1a2736" stroke="#3a4a5e" strokeWidth="0.8" />
        ))}

        {/* ==================== CYLINDER HEAD ==================== */}
        <rect x="200" y="88" width="400" height="72" rx="9" fill="url(#edv-titanium)" stroke="#3a4a5e" strokeWidth="1.5" filter="url(#edv-shadow-deep)" />
        {/* Head fins / heat-dissipation ridges */}
        {[100, 112, 124, 136, 148].map((y, i) => (
          <line key={`fin-${i}`} x1="200" y1={y} x2="260" y2={y} stroke="#2d3748" strokeWidth="1.5" opacity="0.5" />
        ))}
        {/* Valve cover bolts */}
        {[225, 270, 320, 370, 420, 470, 520, 565, 585].map((x, i) => (
          <circle key={`hbolt-${i}`} cx={x} cy="124" r="3" fill="#1e293b" stroke="#4a5568" strokeWidth="0.6" />
        ))}
        {/* Spark plug wires emerging from head */}
        {[275, 355, 465, 545].map((cx, i) => (
          <g key={`spw-${i}`}>
            <line x1={cx} y1="88" x2={cx} y2="68" stroke={i % 2 === 0 ? '#2563eb' : '#ef4444'} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <circle cx={cx} cy="65" r="3" fill="#0d1825" stroke={i % 2 === 0 ? '#3b82f6' : '#f87171'} strokeWidth="0.8" />
          </g>
        ))}

        {/* ==================== DOHC CAMSHAFT SPROCKETS ==================== */}
        {/* Intake cam gear — left */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '310px 52px' }}>
          <circle cx="310" cy="52" r="36" fill="#0a0f18" stroke="url(#edv-gold)" strokeWidth="3.5" strokeDasharray="7 3.5" filter="url(#edv-glow-gold)" />
          <circle cx="310" cy="52" r="14" fill="#78350f" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="310" cy="52" r="5" fill="#0a0f18" />
          {/* Gear teeth */}
          {Array.from({ length: 24 }, (_, i) => {
            const deg = i * 15;
            return (
              <line key={`ig-${i}`}
                x1={310 + 36 * Math.cos(deg * Math.PI / 180)}
                y1={52 + 36 * Math.sin(deg * Math.PI / 180)}
                x2={310 + 41 * Math.cos(deg * Math.PI / 180)}
                y2={52 + 41 * Math.sin(deg * Math.PI / 180)}
                stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Exhaust cam gear — right */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '510px 52px' }}>
          <circle cx="510" cy="52" r="36" fill="#0a0f18" stroke="url(#edv-gold)" strokeWidth="3.5" strokeDasharray="7 3.5" filter="url(#edv-glow-gold)" />
          <circle cx="510" cy="52" r="14" fill="#78350f" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="510" cy="52" r="5" fill="#0a0f18" />
          {Array.from({ length: 24 }, (_, i) => {
            const deg = i * 15;
            return (
              <line key={`eg-${i}`}
                x1={510 + 36 * Math.cos(deg * Math.PI / 180)}
                y1={52 + 36 * Math.sin(deg * Math.PI / 180)}
                x2={510 + 41 * Math.cos(deg * Math.PI / 180)}
                y2={52 + 41 * Math.sin(deg * Math.PI / 180)}
                stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Tensioner / idler pulley — center-top */}
        <g className="animate-[spin_7s_linear_infinite_reverse]" style={{ transformOrigin: '410px 18px' }}>
          <circle cx="410" cy="18" r="18" fill="#0a0f18" stroke="#475569" strokeWidth="2.5" />
          <circle cx="410" cy="18" r="7" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <circle cx="410" cy="18" r="2.5" fill="#0a0f18" />
        </g>
        {/* Timing belt path */}
        <path d="M 274 52 L 274 18 M 274 52 L 274 88 M 546 52 L 546 18 M 546 52 L 546 88 M 274 88 Q 390 105, 546 88"
          stroke="#3a4a5e" strokeWidth="2.8" fill="none" strokeDasharray="6 3" opacity="0.55" />
        <path d="M 274 18 Q 390 0, 546 18"
          stroke="#3a4a5e" strokeWidth="2.8" fill="none" strokeDasharray="6 3" opacity="0.55" />

        {/* ==================== INTAKE MANIFOLD (left, cobalt) ==================== */}
        <g filter="url(#edv-shadow-deep)">
          {/* Plenum chamber */}
          <path d="M 148 98 L 200 98 L 200 148 L 168 148 L 148 168 L 120 168 L 120 98 Z"
            fill="url(#edv-manifold-intake)" stroke="#2563eb" strokeWidth="1.2" opacity="0.92" />
          {/* Individual runner tubes */}
          {[108, 120, 132, 144].map((y, i) => (
            <g key={`ir-${i}`}>
              <rect x="120" y={y} width="28" height="7" rx="3.5" fill="#0d1825" stroke="#2563eb" strokeWidth="0.6" opacity="0.65" />
              <circle cx="124" cy={y + 3.5} r="1.5" fill="#1d4ed8" opacity="0.4" />
            </g>
          ))}
          {/* Throttle body */}
          <rect x="100" y="124" width="22" height="32" rx="4" fill="#0d1825" stroke="#2563eb" strokeWidth="1.4" />
          <circle cx="111" cy="140" r="7" fill="#0a0f18" stroke="#3b82f6" strokeWidth="0.9" />
          <circle cx="111" cy="140" r="3" fill="#1d4ed8" opacity="0.5" />
          {/* Intake air label line */}
          <line x1="111" y1="108" x2="111" y2="95" stroke="#3b82f6" strokeWidth="0.6" opacity="0.35" strokeDasharray="2 2" />
          <text x="111" y="92" textAnchor="middle" fontSize="7" fill="#3b82f6" fontFamily="monospace" opacity="0.5">INTAKE</text>
        </g>

        {/* ==================== EXHAUST MANIFOLD (right, crimson) ==================== */}
        <g filter="url(#edv-shadow-deep)">
          <path d="M 600 98 L 652 98 L 652 168 L 624 168 L 604 148 L 600 148 Z"
            fill="url(#edv-manifold-exhaust)" stroke="#ef4444" strokeWidth="1.2" opacity="0.92" />
          {[108, 120, 132, 144].map((y, i) => (
            <rect key={`er-${i}`} x="600" y={y} width="28" height="7" rx="3.5" fill="#1a0a0a" stroke="#ef4444" strokeWidth="0.6" opacity="0.65" />
          ))}
          {/* Downpipe stub */}
          <rect x="650" y="124" width="22" height="32" rx="4" fill="#1a0a0a" stroke="#ef4444" strokeWidth="1.4" />
          <circle cx="661" cy="140" r="7" fill="#0a0f18" stroke="#f87171" strokeWidth="0.9" />
          <line x1="661" y1="108" x2="661" y2="95" stroke="#f87171" strokeWidth="0.6" opacity="0.35" strokeDasharray="2 2" />
          <text x="661" y="92" textAnchor="middle" fontSize="7" fill="#f87171" fontFamily="monospace" opacity="0.5">EXHAUST</text>
        </g>

        {/* ==================== TURBOCHARGER HOUSING (far right) ==================== */}
        <g filter="url(#edv-shadow-deep)">
          {/* Compressor housing — snail-profile (simplified as overlapping arcs) */}
          <path d="M 700 195 A 52 48 0 1 1 699 283 A 38 34 0 1 0 700 195"
            fill="url(#edv-turbo-spiral)" stroke="#ef4444" strokeWidth="1.5" opacity="0.9" />
          {/* Scroll throat */}
          <ellipse cx="698" cy="240" rx="24" ry="22" fill="none" stroke="#ef4444" strokeWidth="0.6" opacity="0.3" />
          {/* Turbine inlet connection from exhaust manifold */}
          <path d="M 652 155 Q 672 195, 698 228" stroke="#ef4444" strokeWidth="3.2" fill="none" opacity="0.55" strokeLinecap="round" />
          {/* Hot-side flare */}
          <path d="M 698 283 Q 680 310, 660 310" stroke="#ef4444" strokeWidth="2.5" fill="none" opacity="0.4" strokeLinecap="round" />
          {/* Wastegate actuator body */}
          <rect x="735" y="226" width="20" height="14" rx="2" fill="#0d1825" stroke="#475569" strokeWidth="0.9" />
          <line x1="755" y1="233" x2="775" y2="233" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="777" cy="233" r="3" fill="#1e293b" stroke="#475569" strokeWidth="0.6" />
          {/* Charge pipe — compressor outlet to intercooler routing */}
          <path d="M 648 240 Q 610 240, 590 220" stroke="#2563eb" strokeWidth="2.8" fill="none" opacity="0.45" />
          <text x="630" y="216" fontSize="7" fill="#3b82f6" fontFamily="monospace" opacity="0.45">COMPRESSOR</text>
        </g>

        {/* ==================== RECIPROCATING PISTONS + CRANKSHAFT ==================== */}
        {/* Cylinder bore outlines */}
        {[275, 355, 465, 545].map((cx, i) => (
          <rect key={`bore-${i}`} x={cx - 30} y="155" width="60" height="130" rx="3"
            fill="#070b14" stroke="#1e2d3d" strokeWidth="0.8" opacity="0.5" />
        ))}

        {/* Piston groups — each with wrist pin, rod, and crankpin journal */}
        {/* Piston 1 — intake stroke (cobalt, mid-up) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite]" style={{ transformOrigin: '275px 275px' }}>
          <rect x="248" y="200" width="54" height="42" rx="5"
            fill="url(#edv-cobalt-h)" stroke="#60a5fa" strokeWidth="1" filter="url(#edv-glow-blue)" />
          <line x1="250" y1="210" x2="300" y2="210" stroke="#1e40af" strokeWidth="0.9" />
          <line x1="250" y1="218" x2="300" y2="218" stroke="#1e40af" strokeWidth="0.9" />
          <line x1="250" y1="226" x2="300" y2="226" stroke="#1e40af" strokeWidth="0.9" />
          <circle cx="275" cy="236" r="4.5" fill="#0d1825" stroke="#60a5fa" strokeWidth="1" />
          <line x1="275" y1="236" x2="275" y2="305" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="275" y1="236" x2="275" y2="305" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <circle cx="275" cy="310" r="9" fill="#0d1825" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Piston 2 — compression (crimson, near TDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.35s]" style={{ transformOrigin: '355px 275px' }}>
          <rect x="328" y="178" width="54" height="42" rx="5"
            fill="url(#edv-crimson-h)" stroke="#f87171" strokeWidth="1" filter="url(#edv-glow-red)" />
          <line x1="330" y1="188" x2="380" y2="188" stroke="#991b1b" strokeWidth="0.9" />
          <line x1="330" y1="196" x2="380" y2="196" stroke="#991b1b" strokeWidth="0.9" />
          <line x1="330" y1="204" x2="380" y2="204" stroke="#991b1b" strokeWidth="0.9" />
          <circle cx="355" cy="214" r="4.5" fill="#0d1825" stroke="#f87171" strokeWidth="1" />
          <line x1="355" y1="214" x2="355" y2="305" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="355" y1="214" x2="355" y2="305" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <circle cx="355" cy="310" r="9" fill="#0d1825" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Piston 3 — power stroke (cobalt, expanding down) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.7s]" style={{ transformOrigin: '465px 275px' }}>
          <rect x="438" y="225" width="54" height="42" rx="5"
            fill="url(#edv-cobalt-h)" stroke="#60a5fa" strokeWidth="1" filter="url(#edv-glow-blue)" />
          <line x1="440" y1="235" x2="490" y2="235" stroke="#1e40af" strokeWidth="0.9" />
          <line x1="440" y1="243" x2="490" y2="243" stroke="#1e40af" strokeWidth="0.9" />
          <line x1="440" y1="251" x2="490" y2="251" stroke="#1e40af" strokeWidth="0.9" />
          <circle cx="465" cy="261" r="4.5" fill="#0d1825" stroke="#60a5fa" strokeWidth="1" />
          <line x1="465" y1="261" x2="465" y2="305" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="465" y1="261" x2="465" y2="305" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <circle cx="465" cy="310" r="9" fill="#0d1825" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Piston 4 — exhaust (crimson, near BDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_1.05s]" style={{ transformOrigin: '545px 275px' }}>
          <rect x="518" y="205" width="54" height="42" rx="5"
            fill="url(#edv-crimson-h)" stroke="#f87171" strokeWidth="1" filter="url(#edv-glow-red)" />
          <line x1="520" y1="215" x2="570" y2="215" stroke="#991b1b" strokeWidth="0.9" />
          <line x1="520" y1="223" x2="570" y2="223" stroke="#991b1b" strokeWidth="0.9" />
          <line x1="520" y1="231" x2="570" y2="231" stroke="#991b1b" strokeWidth="0.9" />
          <circle cx="545" cy="241" r="4.5" fill="#0d1825" stroke="#f87171" strokeWidth="1" />
          <line x1="545" y1="241" x2="545" y2="305" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="545" y1="241" x2="545" y2="305" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <circle cx="545" cy="310" r="9" fill="#0d1825" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Crankshaft main journal rail */}
        <line x1="275" y1="310" x2="545" y2="310" stroke="#2d3748" strokeWidth="7" strokeLinecap="round" />
        <line x1="275" y1="310" x2="545" y2="310" stroke="#4a5568" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
        {/* Main bearing caps */}
        {[275, 355, 465, 545].map((x) => (
          <rect key={`bcap-${x}`} x={x - 11} y="314" width="22" height="16" rx="2.5"
            fill="#0d1825" stroke="#2d3748" strokeWidth="0.9" />
        ))}

        {/* Oil pan — dark swept shape */}
        <path d="M 210 385 L 590 385 L 578 420 Q 565 438, 540 438 L 280 438 Q 255 438, 242 420 Z"
          fill="#080c16" stroke="#2d3748" strokeWidth="1.5" filter="url(#edv-shadow-light)" />
        {/* Oil pan rivet line */}
        <line x1="220" y1="405" x2="580" y2="405" stroke="#1e293b" strokeWidth="0.6" />
        {/* Drain plug */}
        <rect x="400" y="433" width="16" height="7" rx="1.5" fill="#2d3748" stroke="#475569" strokeWidth="0.5" />
        {/* Oil pan label */}
        <text x="400" y="426" textAnchor="middle" fontSize="7.5" fill="#334155" fontFamily="monospace" letterSpacing="0.12em">OIL PAN</text>

        {/* ==================== OBD-II DIAGNOSTIC PORT (left margin) ==================== */}
        <g filter="url(#edv-glow-blue)">
          {/* Connector shell */}
          <rect x="52" y="210" width="48" height="66" rx="7"
            fill="#080c16" stroke="#2563eb" strokeWidth="1.6" />
          {/* Row 1 pins */}
          {[68, 81, 94, 107].map((x, i) => (
            <circle key={`p1r-${i}`} cx={x} cy="226" r="3.5"
              fill={i < 2 ? '#ef4444' : '#2563eb'} stroke="#080c16" strokeWidth="0.6" />
          ))}
          {/* Row 2 pins */}
          {[68, 81, 94, 107].map((x, i) => (
            <circle key={`p2r-${i}`} cx={x} cy="248" r="3.5"
              fill={i < 2 ? '#f59e0b' : '#60a5fa'} stroke="#080c16" strokeWidth="0.6" />
          ))}
          {/* Shell screws */}
          {[58, 92].map((x) => [217, 269].map((y) => (
            <circle key={`ss-${x}-${y}`} cx={x} cy={y} r="1.8" fill="#334155" />
          )))}
        </g>

        {/* CAN bus signal traces from OBD-II port into engine block */}
        {/* CAN-H (blue) */}
        <path d="M 100 240 L 148 240" stroke="#2563eb" strokeWidth="1.6" fill="none" opacity="0.75" />
        <path d="M 100 240 L 148 240" stroke="#2563eb" strokeWidth="3.5" fill="none" opacity="0.12" filter="url(#edv-glow-blue)" />
        {/* CAN-L (red) */}
        <path d="M 100 252 L 148 252" stroke="#ef4444" strokeWidth="1.6" fill="none" opacity="0.75" />
        <path d="M 100 252 L 148 252" stroke="#ef4444" strokeWidth="3.5" fill="none" opacity="0.12" filter="url(#edv-glow-red)" />

        {/* Digital waveform on CAN-H */}
        <polyline points="108,240 116,240 116,228 124,228 124,252 132,252 132,240 140,240 140,234 148,234"
          stroke="#60a5fa" strokeWidth="1.2" fill="none" opacity="0.7" />
        {/* Digital waveform on CAN-L */}
        <polyline points="108,252 116,252 116,262 124,262 124,246 132,246 132,252 140,252 140,258 148,258"
          stroke="#f87171" strokeWidth="1.2" fill="none" opacity="0.6" />

        {/* ==================== SENSOR NODES ==================== */}
        {/* CKP sensor — lower-left block face */}
        <g filter="url(#edv-shadow-light)">
          <rect x="202" y="308" width="20" height="30" rx="3" fill="#080c16" stroke="#f59e0b" strokeWidth="1" />
          <circle cx="212" cy="323" r="4.5" fill="#78350f" stroke="#fbbf24" strokeWidth="0.9" />
          <line x1="222" y1="295" x2="222" y2="310" stroke="#f59e0b" strokeWidth="1" opacity="0.5" />
          <text x="212" y="350" textAnchor="middle" fontSize="6.5" fill="#b45309" fontFamily="monospace" opacity="0.6">CKP</text>
        </g>

        {/* MAP sensor — on intake manifold */}
        <g filter="url(#edv-shadow-light)">
          <rect x="156" y="100" width="18" height="22" rx="2.5" fill="#080c16" stroke="#60a5fa" strokeWidth="1" />
          <line x1="174" y1="111" x2="200" y2="111" stroke="#2563eb" strokeWidth="1" opacity="0.45" />
          <text x="165" y="134" textAnchor="middle" fontSize="6.5" fill="#3b82f6" fontFamily="monospace" opacity="0.55">MAP</text>
        </g>

        {/* Knock sensor — on block underside */}
        <g filter="url(#edv-shadow-light)">
          <rect x="400" y="386" width="22" height="15" rx="2" fill="#080c16" stroke="#ef4444" strokeWidth="0.9" />
          <line x1="411" y1="386" x2="411" y2="370" stroke="#ef4444" strokeWidth="1" opacity="0.45" />
          <text x="411" y="414" textAnchor="middle" fontSize="6.5" fill="#f87171" fontFamily="monospace" opacity="0.55">KNOCK</text>
        </g>

        {/* IAT sensor — intake runner */}
        <g>
          <rect x="130" y="158" width="14" height="10" rx="2" fill="#080c16" stroke="#60a5fa" strokeWidth="0.7" opacity="0.8" />
          <text x="137" y="178" textAnchor="middle" fontSize="5.5" fill="#3b82f6" fontFamily="monospace" opacity="0.45">IAT</text>
        </g>

        {/* ==================== COOLANT / OIL PASSAGE INDICATORS ==================== */}
        {/* Coolant jacket hint lines inside block */}
        <g opacity="0.15" stroke="#3b82f6" strokeWidth="0.5" fill="none">
          <path d="M 230 220 Q 260 210, 290 220" />
          <path d="M 310 270 Q 340 260, 370 270" />
          <path d="M 430 220 Q 460 210, 490 220" />
          <path d="M " />
        </g>

        {/* ==================== SUBTLE LABEL CALLOUTS ==================== */}
        <g fontFamily="monospace" fontSize="7" opacity="0.45">
          {/* OBD-II annotation */}
          <text x="76" y="290" textAnchor="middle" fill="#60a5fa">OBD-II</text>
          <text x="76" y="300" textAnchor="middle" fill="#475569">PORT</text>
          {/* Cam gear annotations */}
          <text x="310" y="28" textAnchor="middle" fill="#fbbf24">INT CAM</text>
          <text x="510" y="28" textAnchor="middle" fill="#fbbf24">EXH CAM</text>
        </g>
      </svg>

      {/* Bottom status bar */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[10px] select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-green-400">ONLINE</span>
          </span>
          <span className="text-zinc-700">│</span>
          <span className="text-zinc-500">CAN BUS v2.0</span>
          <span className="text-zinc-700">│</span>
          <span className="text-zinc-500">16-PIN</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-zinc-600">DTC:</span>
          <span className="text-green-400 font-bold tracking-wider">NONE</span>
          <span className="text-zinc-700">│</span>
          <span className="text-zinc-500">CYL 1-4 SYNCED</span>
        </div>
      </div>
    </div>
  );
}
