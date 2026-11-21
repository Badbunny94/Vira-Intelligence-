import React from 'react';

/**
 * EngineDiagnosticVisual — borderless 3D-shaded mechanical engine & diagnostic sculpture.
 *
 * No outer card, no border, no background box. The SVG floats directly on the
 * midnight-navy page gradient like a reference 3D sculpture.
 *
 * Colors: gunmetal (#1e293b / #334155 / #0f172a), cobalt blue (#1d4ed8 / #3b82f6),
 *         crimson red (#dc2626 / #ef4444), warm gold (#d97706 / #fbbf24).
 */
export default function EngineDiagnosticVisual() {
  return (
    <div className="w-full flex items-center justify-center" style={{ height: '520px' }}>
      <svg
        className="w-full"
        style={{ maxWidth: '540px', height: 'auto' }}
        viewBox="0 0 540 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="3D mechanical engine and OBD-II diagnostic sculpture"
      >
        <defs>
          {/* ── Metallic gradients ── */}
          <linearGradient id="eng-gunmetal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="eng-titanium" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#2d3748" />
            <stop offset="100%" stopColor="#1a202c" />
          </linearGradient>
          <linearGradient id="eng-cobalt-cover" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="40%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eng-crimson-housing" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
          <linearGradient id="eng-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id="eng-piston-cobalt" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="30%" stopColor="#3b82f6" />
            <stop offset="70%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eng-piston-crimson" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7f1d1d" />
            <stop offset="30%" stopColor="#ef4444" />
            <stop offset="70%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="eng-manifold-intake" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="eng-manifold-exhaust" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#1a0a0a" />
          </linearGradient>

          {/* ── Filters ── */}
          <filter id="eng-shadow-deep" x="-20%" y="-10%" width="140%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor="#000" floodOpacity="0.7" />
          </filter>
          <filter id="eng-shadow-light" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.5" />
          </filter>
          <filter id="eng-glow-blue" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eng-glow-red" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eng-glow-gold" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>

          {/* Specular highlight gradient for metallic sheen */}
          <linearGradient id="eng-specular" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.12" />
            <stop offset="40%" stopColor="#fff" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* ═══════════════════════════════════════════════════════════
            BACKGROUND SIGNAL RINGS — subtle, no container box
        ═══════════════════════════════════════════════════════════ */}
        <g opacity="0.2">
          <circle cx="270" cy="270" r="230" fill="none" stroke="#3b82f6" strokeWidth="0.5" strokeDasharray="2 10" className="animate-[spin_60s_linear_infinite]" style={{ transformOrigin: '270px 270px' }} />
          <circle cx="270" cy="270" r="210" fill="none" stroke="#ef4444" strokeWidth="0.5" strokeDasharray="4 14" className="animate-[spin_45s_linear_infinite_reverse]" style={{ transformOrigin: '270px 270px' }} />
          <circle cx="270" cy="270" r="190" fill="none" stroke="#fbbf24" strokeWidth="0.5" strokeDasharray="1 7" className="animate-[spin_35s_linear_infinite]" style={{ transformOrigin: '270px 270px' }} />
        </g>

        {/* ═══════════════════════════════════════════════════════════
            ENGINE BLOCK — main cast-iron body
        ═══════════════════════════════════════════════════════════ */}
        <rect x="100" y="160" width="340" height="200" rx="10"
          fill="url(#eng-gunmetal)" stroke="#475569" strokeWidth="1.2"
          filter="url(#eng-shadow-deep)" />
        {/* Specular highlight on block face */}
        <rect x="100" y="160" width="340" height="200" rx="10"
          fill="url(#eng-specular)" pointerEvents="none" />
        {/* Block detail lines — coolant passages */}
        {[210, 260, 310, 350].map((y, i) => (
          <line key={`blk-${i}`} x1="100" y1={y} x2="440" y2={y}
            stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        ))}
        {/* Vertical bore dividers */}
        {[170, 245, 330, 405].map((x, i) => (
          <line key={`blkv-${i}`} x1={x} y1="160" x2={x} y2="360"
            stroke="#1e293b" strokeWidth="0.6" opacity="0.4" />
        ))}
        {/* Top-edge bolt heads */}
        {[120, 155, 190, 225, 260, 295, 330, 365, 400, 425].map((x, i) => (
          <circle key={`bolt-${i}`} cx={x} cy="172" r="3"
            fill="#1e293b" stroke="#475569" strokeWidth="0.6" />
        ))}

        {/* ═══════════════════════════════════════════════════════════
            CYLINDER HEAD — dark titanium with valve cover bolts
        ═══════════════════════════════════════════════════════════ */}
        <rect x="90" y="95" width="360" height="70" rx="8"
          fill="url(#eng-titanium)" stroke="#475569" strokeWidth="1.2"
          filter="url(#eng-shadow-deep)" />
        <rect x="90" y="95" width="360" height="70" rx="8"
          fill="url(#eng-specular)" pointerEvents="none" />
        {/* Valve cover heat fins (left side only) */}
        {[108, 118, 128, 138].map((y, i) => (
          <line key={`fin-${i}`} x1="90" y1={y} x2="140" y2={y}
            stroke="#2d3748" strokeWidth="1.5" opacity="0.5" />
        ))}
        {/* Spark plug wire towers */}
        {[170, 245, 330, 405].map((cx, i) => (
          <g key={`spw-${i}`}>
            <rect x={cx - 6} y="80" width="12" height="18" rx="2"
              fill="#0f172a" stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="0.8" opacity="0.85" />
            <line x1={cx} y1="80" x2={cx} y2="68"
              stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
            <circle cx={cx} cy="65" r="2.5" fill="#0f172a" stroke={i % 2 === 0 ? '#60a5fa' : '#f87171'} strokeWidth="0.6" />
          </g>
        ))}
        {/* Valve cover bolts */}
        {[115, 150, 185, 220, 255, 290, 325, 360, 395, 430, 435].map((x, i) => (
          <circle key={`vcbolt-${i}`} cx={x} cy="130" r="2.8"
            fill="#1e293b" stroke="#475569" strokeWidth="0.5" />
        ))}

        {/* ═══════════════════════════════════════════════════════════
            DOHC CAMSHAFT SPROCKETS — gold, rotating
        ═══════════════════════════════════════════════════════════ */}
        {/* Intake cam gear — left */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '190px 55px' }}>
          <circle cx="190" cy="55" r="32" fill="#0f172a" stroke="url(#eng-gold)" strokeWidth="3"
            strokeDasharray="6 3" filter="url(#eng-glow-gold)" />
          <circle cx="190" cy="55" r="12" fill="#78350f" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="190" cy="55" r="4" fill="#0f172a" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`ig-${i}`}
                x1={190 + 32 * Math.cos(deg * Math.PI / 180)}
                y1={55 + 32 * Math.sin(deg * Math.PI / 180)}
                x2={190 + 37 * Math.cos(deg * Math.PI / 180)}
                y2={55 + 37 * Math.sin(deg * Math.PI / 180)}
                stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Exhaust cam gear — right */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '350px 55px' }}>
          <circle cx="350" cy="55" r="32" fill="#0f172a" stroke="url(#eng-gold)" strokeWidth="3"
            strokeDasharray="6 3" filter="url(#eng-glow-gold)" />
          <circle cx="350" cy="55" r="12" fill="#78350f" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="350" cy="55" r="4" fill="#0f172a" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`eg-${i}`}
                x1={350 + 32 * Math.cos(deg * Math.PI / 180)}
                y1={55 + 32 * Math.sin(deg * Math.PI / 180)}
                x2={350 + 37 * Math.cos(deg * Math.PI / 180)}
                y2={55 + 37 * Math.sin(deg * Math.PI / 180)}
                stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Tensioner pulley — center top */}
        <g className="animate-[spin_7s_linear_infinite_reverse]" style={{ transformOrigin: '270px 22px' }}>
          <circle cx="270" cy="22" r="16" fill="#0f172a" stroke="#475569" strokeWidth="2" />
          <circle cx="270" cy="22" r="6" fill="#1e293b" stroke="#334155" strokeWidth="0.8" />
          <circle cx="270" cy="22" r="2" fill="#0f172a" />
        </g>
        {/* Timing belt path */}
        <path d="M 158 55 L 158 22 M 158 55 L 158 88 M 382 55 L 382 22 M 382 55 L 382 88 M 158 88 Q 270 104, 382 88"
          stroke="#334155" strokeWidth="2.5" fill="none" strokeDasharray="5 2.5" opacity="0.5" />
        <path d="M 158 22 Q 270 4, 382 22"
          stroke="#334155" strokeWidth="2.5" fill="none" strokeDasharray="5 2.5" opacity="0.5" />

        {/* ═══════════════════════════════════════════════════════════
            INTAKE MANIFOLD — cobalt-blue plenum, left side
        ═══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-shadow-light)">
          <path d="M 55 105 L 90 105 L 90 155 L 65 155 L 55 170 L 30 170 L 30 105 Z"
            fill="url(#eng-manifold-intake)" stroke="#3b82f6" strokeWidth="1" opacity="0.9" />
          <path d="M 55 105 L 90 105 L 90 155 L 65 155 L 55 170 L 30 170 L 30 105 Z"
            fill="url(#eng-specular)" pointerEvents="none" opacity="0.5" />
          {/* Runner tubes */}
          {[112, 124, 136, 148].map((y, i) => (
            <rect key={`ir-${i}`} x="30" y={y} width="26" height="6" rx="3"
              fill="#0f172a" stroke="#3b82f6" strokeWidth="0.5" opacity="0.6" />
          ))}
          {/* Throttle body */}
          <rect x="12" y="130" width="20" height="28" rx="3"
            fill="#0f172a" stroke="#3b82f6" strokeWidth="1.2" />
          <circle cx="22" cy="144" r="5" fill="#0f172a" stroke="#60a5fa" strokeWidth="0.7" />
        </g>

        {/* ═══════════════════════════════════════════════════════════
            EXHAUST MANIFOLD — crimson-red, right side
        ═══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-shadow-light)">
          <path d="M 450 105 L 485 105 L 485 170 L 460 170 L 450 155 L 450 155 Z"
            fill="url(#eng-manifold-exhaust)" stroke="#ef4444" strokeWidth="1" opacity="0.9" />
          <path d="M 450 105 L 485 105 L 485 155 L 460 155 L 450 170 L 450 170 Z"
            fill="url(#eng-specular)" pointerEvents="none" opacity="0.4" />
          {[112, 124, 136, 148].map((y, i) => (
            <rect key={`er-${i}`} x="450" y={y} width="26" height="6" rx="3"
              fill="#1a0a0a" stroke="#ef4444" strokeWidth="0.5" opacity="0.6" />
          ))}
          {/* Downpipe stub */}
          <rect x="483" y="130" width="20" height="28" rx="3"
            fill="#1a0a0a" stroke="#ef4444" strokeWidth="1.2" />
          <circle cx="493" cy="144" r="5" fill="#0f172a" stroke="#f87171" strokeWidth="0.7" />
        </g>

        {/* ═══════════════════════════════════════════════════════════
            TURBOCHARGER HOUSING — far right, crimson snail profile
        ═══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-shadow-deep)">
          {/* Compressor housing — spiral shape */}
          <path d="M 500 190 A 48 44 0 1 1 499 278 A 34 30 0 1 0 500 190"
            fill="url(#eng-crimson-housing)" stroke="#ef4444" strokeWidth="1.4" opacity="0.88" />
          <path d="M 500 190 A 48 44 0 1 1 499 278 A 34 30 0 1 0 500 190"
            fill="url(#eng-specular)" pointerEvents="none" opacity="0.35" />
          {/* Scroll throat ring */}
          <ellipse cx="499" cy="235" rx="22" ry="20"
            fill="none" stroke="#ef4444" strokeWidth="0.5" opacity="0.25" />
          {/* Turbine inlet from exhaust manifold */}
          <path d="M 485 155 Q 505 195, 499 225"
            stroke="#ef4444" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round" />
          {/* Wastegate actuator */}
          <rect x="532" y="222" width="18" height="12" rx="2"
            fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
          <line x1="550" y1="228" x2="568" y2="228" stroke="#475569" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="570" cy="228" r="2.5" fill="#1e293b" stroke="#475569" strokeWidth="0.5" />
          {/* Charge pipe to intercooler */}
          <path d="M 448 235 Q 410 235, 395 215"
            stroke="#3b82f6" strokeWidth="2.5" fill="none" opacity="0.4" />
        </g>

        {/* ═══════════════════════════════════════════════════════════
            RECIPROCATING PISTONS — 4 cylinders with rods & crankshaft
        ═══════════════════════════════════════════════════════════ */}
        {/* Cylinder bore outlines */}
        {[170, 245, 330, 405].map((cx, i) => (
          <rect key={`bore-${i}`} x={cx - 26} y="160" width="52" height="115" rx="3"
            fill="#070b14" stroke="#1e293b" strokeWidth="0.6" opacity="0.45" />
        ))}

        {/* Piston 1 — intake stroke (cobalt, mid-up) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite]" style={{ transformOrigin: '170px 260px' }}>
          <rect x="147" y="195" width="46" height="36" rx="4"
            fill="url(#eng-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.8" filter="url(#eng-glow-blue)" />
          <line x1="149" y1="204" x2="191" y2="204" stroke="#1e3a8a" strokeWidth="0.7" />
          <line x1="149" y1="211" x2="191" y2="211" stroke="#1e3a8a" strokeWidth="0.7" />
          <line x1="149" y1="218" x2="191" y2="218" stroke="#1e3a8a" strokeWidth="0.7" />
          <circle cx="170" cy="227" r="3.8" fill="#0f172a" stroke="#60a5fa" strokeWidth="0.8" />
          <line x1="170" y1="227" x2="170" y2="290" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="170" y1="227" x2="170" y2="290" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
          <circle cx="170" cy="295" r="7.5" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        </g>

        {/* Piston 2 — compression (crimson, near TDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.35s]" style={{ transformOrigin: '245px 260px' }}>
          <rect x="222" y="176" width="46" height="36" rx="4"
            fill="url(#eng-piston-crimson)" stroke="#f87171" strokeWidth="0.8" filter="url(#eng-glow-red)" />
          <line x1="224" y1="185" x2="266" y2="185" stroke="#7f1d1d" strokeWidth="0.7" />
          <line x1="224" y1="192" x2="266" y2="192" stroke="#7f1d1d" strokeWidth="0.7" />
          <line x1="224" y1="199" x2="266" y2="199" stroke="#7f1d1d" strokeWidth="0.7" />
          <circle cx="245" cy="208" r="3.8" fill="#0f172a" stroke="#f87171" strokeWidth="0.8" />
          <line x1="245" y1="208" x2="245" y2="290" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="245" y1="208" x2="245" y2="290" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
          <circle cx="245" cy="295" r="7.5" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        </g>

        {/* Piston 3 — power stroke (cobalt, expanding down) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.7s]" style={{ transformOrigin: '330px 260px' }}>
          <rect x="307" y="218" width="46" height="36" rx="4"
            fill="url(#eng-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.8" filter="url(#eng-glow-blue)" />
          <line x1="309" y1="227" x2="351" y2="227" stroke="#1e3a8a" strokeWidth="0.7" />
          <line x1="309" y1="234" x2="351" y2="234" stroke="#1e3a8a" strokeWidth="0.7" />
          <line x1="309" y1="241" x2="351" y2="241" stroke="#1e3a8a" strokeWidth="0.7" />
          <circle cx="330" cy="250" r="3.8" fill="#0f172a" stroke="#60a5fa" strokeWidth="0.8" />
          <line x1="330" y1="250" x2="330" y2="290" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="330" y1="250" x2="330" y2="290" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
          <circle cx="330" cy="295" r="7.5" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        </g>

        {/* Piston 4 — exhaust (crimson, near BDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_1.05s]" style={{ transformOrigin: '405px 260px' }}>
          <rect x="382" y="198" width="46" height="36" rx="4"
            fill="url(#eng-piston-crimson)" stroke="#f87171" strokeWidth="0.8" filter="url(#eng-glow-red)" />
          <line x1="384" y1="207" x2="426" y2="207" stroke="#7f1d1d" strokeWidth="0.7" />
          <line x1="384" y1="214" x2="426" y2="214" stroke="#7f1d1d" strokeWidth="0.7" />
          <line x1="384" y1="221" x2="426" y2="221" stroke="#7f1d1d" strokeWidth="0.7" />
          <circle cx="405" cy="230" r="3.8" fill="#0f172a" stroke="#f87171" strokeWidth="0.8" />
          <line x1="405" y1="230" x2="405" y2="290" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="405" y1="230" x2="405" y2="290" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
          <circle cx="405" cy="295" r="7.5" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        </g>

        {/* Crankshaft main journal rail */}
        <line x1="170" y1="295" x2="405" y2="295" stroke="#2d3748" strokeWidth="6" strokeLinecap="round" />
        <line x1="170" y1="295" x2="405" y2="295" stroke="#475569" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
        {/* Main bearing caps */}
        {[170, 245, 330, 405].map((x) => (
          <rect key={`bcap-${x}`} x={x - 10} y="299" width="20" height="14" rx="2"
            fill="#0f172a" stroke="#2d3748" strokeWidth="0.7" />
        ))}

        {/* Oil pan — swept dark shape */}
        <path d="M 100 360 L 440 360 L 430 390 Q 420 408, 400 408 L 140 408 Q 120 408, 110 390 Z"
          fill="#080c16" stroke="#2d3748" strokeWidth="1.2" filter="url(#eng-shadow-light)" />
        <line x1="108" y1="380" x2="432" y2="380" stroke="#1e293b" strokeWidth="0.5" opacity="0.5" />
        <rect x="265" y="403" width="14" height="6" rx="1.5" fill="#2d3748" stroke="#475569" strokeWidth="0.4" />

        {/* ═══════════════════════════════════════════════════════════
            OBD-II DIAGNOSTIC PORT — far left margin
        ═══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-glow-blue)">
          <rect x="18" y="200" width="42" height="58" rx="6"
            fill="#080c16" stroke="#3b82f6" strokeWidth="1.4" />
          {/* Pin row 1 */}
          {[32, 43, 54, 65].map((x, i) => (
            <circle key={`p1-${i}`} cx={x} cy="215" r="3"
              fill={i < 2 ? '#ef4444' : '#3b82f6'} stroke="#080c16" strokeWidth="0.4" />
          ))}
          {/* Pin row 2 */}
          {[32, 43, 54, 65].map((x, i) => (
            <circle key={`p2-${i}`} cx={x} cy="236" r="3"
              fill={i < 2 ? '#fbbf24' : '#60a5fa'} stroke="#080c16" strokeWidth="0.4" />
          ))}
          {/* Shell screws */}
          {[24, 52].map((x) => [207, 251].map((y) => (
            <circle key={`ss-${x}-${y}`} cx={x} cy={y} r="1.5" fill="#334155" />
          )))}
        </g>

        {/* CAN bus signal traces into engine */}
        <path d="M 60 228 L 100 228" stroke="#3b82f6" strokeWidth="1.4" fill="none" opacity="0.7" />
        <path d="M 60 228 L 100 228" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.1" filter="url(#eng-glow-blue)" />
        <path d="M 60 242 L 100 242" stroke="#ef4444" strokeWidth="1.4" fill="none" opacity="0.7" />
        {/* Digital waveform */}
        <polyline points="66,228 74,228 74,218 82,218 82,238 90,238 90,228 96,228"
          stroke="#60a5fa" strokeWidth="1" fill="none" opacity="0.65" />

        {/* ═══════════════════════════════════════════════════════════
            SENSOR NODES — CKP, MAP, KNOCK
        ═══════════════════════════════════════════════════════════ */}
        {/* CKP sensor — lower-left block */}
        <g filter="url(#eng-shadow-light)">
          <rect x="92" y="300" width="18" height="26" rx="2.5"
            fill="#080c16" stroke="#fbbf24" strokeWidth="0.9" />
          <circle cx="101" cy="313" r="3.8" fill="#78350f" stroke="#fbbf24" strokeWidth="0.7" />
          <line x1="101" y1="298" x2="101" y2="285" stroke="#fbbf24" strokeWidth="0.8" opacity="0.4" />
        </g>
        {/* MAP sensor — intake manifold */}
        <g filter="url(#eng-shadow-light)">
          <rect x="48" y="110" width="16" height="18" rx="2"
            fill="#080c16" stroke="#60a5fa" strokeWidth="0.8" />
          <line x1="64" y1="119" x2="90" y2="119" stroke="#3b82f6" strokeWidth="0.8" opacity="0.4" />
        </g>
        {/* Knock sensor — block underside */}
        <g filter="url(#eng-shadow-light)">
          <rect x="258" y="362" width="20" height="12" rx="2"
            fill="#080c16" stroke="#ef4444" strokeWidth="0.7" />
          <line x1="268" y1="362" x2="268" y2="348" stroke="#ef4444" strokeWidth="0.8" opacity="0.4" />
        </g>

        {/* ═══════════════════════════════════════════════════════════
            CIRCULAR TELEMETRY PEDESTAL — underneath the engine
        ═══════════════════════════════════════════════════════════ */}
        <g opacity="0.75">
          <ellipse cx="270" cy="425" rx="155" ry="18"
            fill="none" stroke="#1e3a5f" strokeWidth="1.2" />
          <ellipse cx="270" cy="425" rx="140" ry="15"
            fill="#080c16" stroke="#3b82f6" strokeWidth="0.5" opacity="0.35" />
          <ellipse cx="270" cy="425" rx="110" ry="11"
            fill="none" stroke="#334155" strokeWidth="0.4" opacity="0.3" />
          {/* Radial spokes */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
            <line key={`spoke-${i}`}
              x1={270 + 140 * Math.cos(deg * Math.PI / 180)}
              y1={425 + 15 * Math.sin(deg * Math.PI / 180)}
              x2={270 + 110 * Math.cos(deg * Math.PI / 180)}
              y2={425 + 11 * Math.sin(deg * Math.PI / 180)}
              stroke="#3b82f6" strokeWidth="0.35" opacity="0.25"
            />
          ))}
          {/* Center node */}
          <circle cx="270" cy="425" r="7" fill="#080c16" stroke="#3b82f6" strokeWidth="0.7" opacity="0.5" />
          <circle cx="270" cy="425" r="2.5" fill="#3b82f6" opacity="0.35" className="animate-pulse" />
        </g>

        {/* ═══════════════════════════════════════════════════════════
            GLOWING AMBIENT BASE LINE — where engine meets pedestal
        ═══════════════════════════════════════════════════════════ */}
        <ellipse cx="270" cy="362" rx="175" ry="5"
          fill="none" stroke="#3b82f6" strokeWidth="0.6" opacity="0.15"
          filter="url(#eng-glow-blue)" />
      </svg>
    </div>
  );
}
