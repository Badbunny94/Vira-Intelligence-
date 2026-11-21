import React from 'react';

/**
 * EngineDiagnosticVisual — high-fidelity 3D-shaded automotive inline-4 engine
 * on a glowing telemetry pedestal. Floating directly on the midnight-navy page
 * gradient with no container border or background box.
 *
 * Matches reference visual: cobalt-blue intake side, crimson-red exhaust/turbo
 * side, gold cam gears, deep gunmetal block, strong directional specular
 * highlights, and soft volumetric rim-light halos.
 */
export default function EngineDiagnosticVisual() {
  return (
    <div className="w-full flex items-center justify-center" style={{ height: '540px' }}>
      <svg
        className="w-full"
        style={{ maxWidth: '580px', height: 'auto' }}
        viewBox="0 0 580 540"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="3D automotive engine and OBD-II diagnostic sculpture"
      >
        <defs>
          {/* ── Core metallic gradients ── */}
          <linearGradient id="eg-block" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4a5568" />
            <stop offset="30%" stopColor="#2d3748" />
            <stop offset="70%" stopColor="#151f2e" />
            <stop offset="100%" stopColor="#0a0f18" />
          </linearGradient>
          <linearGradient id="eg-head" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5a6578" />
            <stop offset="40%" stopColor="#3a4a5e" />
            <stop offset="100%" stopColor="#1a2736" />
          </linearGradient>
          <linearGradient id="eg-intake" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="30%" stopColor="#3b82f6" />
            <stop offset="70%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eg-exhaust" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="30%" stopColor="#ef4444" />
            <stop offset="70%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="eg-turbo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="40%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>
          <linearGradient id="eg-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="25%" stopColor="#fbbf24" />
            <stop offset="60%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
          <linearGradient id="eg-piston-cobalt" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="20%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#93c5fd" />
            <stop offset="80%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eg-piston-crimson" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7f1d1d" />
            <stop offset="20%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#fca5a5" />
            <stop offset="80%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="eg-specular" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="30%" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="eg-specular-h" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#fff" stopOpacity="0" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0.06" />
          </linearGradient>
          <radialGradient id="eg-glow-blue" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="eg-glow-red" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>

          {/* ── Filters ── */}
          <filter id="eg-shadow-deep" x="-25%" y="-10%" width="150%" height="135%">
            <feDropShadow dx="0" dy="14" stdDeviation="22" floodColor="#000" floodOpacity="0.8" />
          </filter>
          <filter id="eg-shadow-mid" x="-15%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="12" floodColor="#000" floodOpacity="0.6" />
          </filter>
          <filter id="eg-glow-strong" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eg-glow-med" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eg-glow-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eg-blur-large" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="50" />
          </filter>
        </defs>

        {/* ════════════════════════════════════════════════════════════
            AMBIENT VOLUMETRIC GLOW — behind the engine
        ════════════════════════════════════════════════════════════ */}
        <ellipse cx="280" cy="250" rx="180" ry="160"
          fill="url(#eg-glow-red)" opacity="0.3" filter="url(#eg-blur-large)" pointerEvents="none" />
        <ellipse cx="320" cy="250" rx="160" ry="150"
          fill="url(#eg-glow-blue)" opacity="0.25" filter="url(#eg-blur-large)" pointerEvents="none" />

        {/* ════════════════════════════════════════════════════════════
            BACKGROUND SIGNAL RINGS — faint ambient spin
        ════════════════════════════════════════════════════════════ */}
        <g opacity="0.12">
          <circle cx="280" cy="270" r="245" fill="none" stroke="#3b82f6" strokeWidth="0.35"
            strokeDasharray="2 12" className="animate-[spin_80s_linear_infinite]" style={{ transformOrigin: '280px 270px' }} />
          <circle cx="280" cy="270" r="222" fill="none" stroke="#ef4444" strokeWidth="0.35"
            strokeDasharray="4 16" className="animate-[spin_60s_linear_infinite_reverse]" style={{ transformOrigin: '280px 270px' }} />
          <circle cx="280" cy="270" r="200" fill="none" stroke="#fbbf24" strokeWidth="0.35"
            strokeDasharray="1 8" className="animate-[spin_45s_linear_infinite]" style={{ transformOrigin: '280px 270px' }} />
        </g>

        {/* ════════════════════════════════════════════════════════════
            ENGINE BLOCK — main cast-iron body with depth layers
        ════════════════════════════════════════════════════════════ */}
        {/* Base shadow beneath block */}
        <ellipse cx="280" cy="365" rx="170" ry="8" fill="#000" opacity="0.35" filter="url(#eg-glow-soft)" pointerEvents="none" />
        {/* Main block */}
        <rect x="105" y="150" width="310" height="205" rx="9"
          fill="url(#eg-block)" stroke="#5a6578" strokeWidth="1.4"
          filter="url(#eg-shadow-deep)" />
        {/* Top specular band */}
        <rect x="105" y="150" width="310" height="90" rx="9"
          fill="url(#eg-specular)" pointerEvents="none" />
        {/* Cross-hatch coolant passages */}
        {[198, 250, 302, 345].map((y, i) => (
          <line key={`cp-${i}`} x1="105" y1={y} x2="415" y2={y}
            stroke="#0d1825" strokeWidth="0.6" opacity="0.5" />
        ))}
        {/* Cylinder bore divider ribs */}
        {[172, 245, 330, 400].map((x, i) => (
          <line key={`rd-${i}`} x1={x} y1="150" x2={x} y2="355"
            stroke="#0d1825" strokeWidth="0.6" opacity="0.35" />
        ))}
        {/* Head bolt circle array */}
        {[122, 155, 188, 221, 254, 287, 320, 353, 386, 408].map((x, i) => (
          <circle key={`hb-${i}`} cx={x} cy="162" r="2.8"
            fill="#1a202c" stroke="#5a6578" strokeWidth="0.5" />
        ))}

        {/* ════════════════════════════════════════════════════════════
            CYLINDER HEAD — aluminum with fin detail
        ════════════════════════════════════════════════════════════ */}
        <rect x="92" y="85" width="336" height="70" rx="7"
          fill="url(#eg-head)" stroke="#5a6578" strokeWidth="1.3"
          filter="url(#eg-shadow-deep)" />
        <rect x="92" y="85" width="336" height="35" rx="7"
          fill="url(#eg-specular)" pointerEvents="none" />
        {/* Valve cover heat fins (left edge only) */}
        {[98, 108, 118, 128, 138].map((y, i) => (
          <line key={`hfin-${i}`} x1="92" y1={y} x2="145" y2={y}
            stroke="#2d3748" strokeWidth="1.5" opacity="0.45" />
        ))}
        {/* Spark plug wire towers */}
        {[172, 245, 330, 400].map((cx, i) => (
          <g key={`sp-${i}`}>
            <rect x={cx - 5.5} y="68" width="11" height="18" rx="2"
              fill="#0d1520" stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="0.7" opacity="0.88" />
            <line x1={cx} y1="68" x2={cx} y2="55"
              stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="2.2" strokeLinecap="round" opacity="0.58" />
            <circle cx={cx} cy="52" r="2.4" fill="#0d1520"
              stroke={i % 2 === 0 ? '#60a5fa' : '#f87171'} strokeWidth="0.5" />
          </g>
        ))}
        {/* Valve cover bolts */}
        {[115, 152, 189, 226, 263, 300, 337, 374, 411].map((x, i) => (
          <circle key={`vc-${i}`} cx={x} cy="120" r="2.5"
            fill="#1a202c" stroke="#5a6578" strokeWidth="0.5" />
        ))}

        {/* ════════════════════════════════════════════════════════════
            DOHC CAM SPROCKETS — gold, rotating opposite
        ════════════════════════════════════════════════════════════ */}
        {/* Intake cam gear — left */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '200px 50px' }}>
          <circle cx="200" cy="50" r="28" fill="#0a0f18" stroke="url(#eg-gold)" strokeWidth="3"
            strokeDasharray="5.5 2.8" filter="url(#eg-glow-med)" />
          <circle cx="200" cy="50" r="10" fill="#78350f" stroke="#fbbf24" strokeWidth="1.1" />
          <circle cx="200" cy="50" r="3.5" fill="#0a0f18" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`igt-${i}`}
                x1={200 + 28 * Math.cos(deg * Math.PI / 180)}
                y1={50 + 28 * Math.sin(deg * Math.PI / 180)}
                x2={200 + 33.5 * Math.cos(deg * Math.PI / 180)}
                y2={50 + 33.5 * Math.sin(deg * Math.PI / 180)}
                stroke="#fde68a" strokeWidth="1.9" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Exhaust cam gear — right */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '355px 50px' }}>
          <circle cx="355" cy="50" r="28" fill="#0a0f18" stroke="url(#eg-gold)" strokeWidth="3"
            strokeDasharray="5.5 2.8" filter="url(#eg-glow-med)" />
          <circle cx="355" cy="50" r="10" fill="#78350f" stroke="#fbbf24" strokeWidth="1.1" />
          <circle cx="355" cy="50" r="3.5" fill="#0a0f18" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`egt-${i}`}
                x1={355 + 28 * Math.cos(deg * Math.PI / 180)}
                y1={50 + 28 * Math.sin(deg * Math.PI / 180)}
                x2={355 + 33.5 * Math.cos(deg * Math.PI / 180)}
                y2={50 + 33.5 * Math.sin(deg * Math.PI / 180)}
                stroke="#fde68a" strokeWidth="1.9" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Tensioner pulley — center top */}
        <g className="animate-[spin_7s_linear_infinite_reverse]" style={{ transformOrigin: '278px 16px' }}>
          <circle cx="278" cy="16" r="14" fill="#0a0f18" stroke="#5a6578" strokeWidth="2" />
          <circle cx="278" cy="16" r="5.5" fill="#1e293b" stroke="#334155" strokeWidth="0.7" />
          <circle cx="278" cy="16" r="2" fill="#0a0f18" />
        </g>
        {/* Timing chain path */}
        <path d="M 172 50 L 172 16 M 172 50 L 172 80 M 384 50 L 384 16 M 384 50 L 384 80 M 172 80 Q 278 96, 384 80"
          stroke="#334155" strokeWidth="2.4" fill="none" strokeDasharray="4.5 2.2" opacity="0.48" />
        <path d="M 172 16 Q 278 -2, 384 16"
          stroke="#334155" strokeWidth="2.4" fill="none" strokeDasharray="4.5 2.2" opacity="0.48" />

        {/* ════════════════════════════════════════════════════════════
            INTAKE MANIFOLD — cobalt-blue plenum, left side
        ════════════════════════════════════════════════════════════ */}
        <g filter="url(#eg-shadow-mid)">
          <path d="M 50 95 L 92 95 L 92 145 L 64 145 L 50 160 L 26 160 L 26 95 Z"
            fill="url(#eg-intake)" stroke="#60a5fa" strokeWidth="1" opacity="0.92" />
          <path d="M 50 95 L 92 95 L 92 118 L 68 118 L 50 118 Z"
            fill="url(#eg-specular)" pointerEvents="none" opacity="0.6" />
          {/* Runner tubes */}
          {[103, 113, 123, 133].map((y, i) => (
            <rect key={`irt-${i}`} x="26" y={y} width="25" height="5.5" rx="2.8"
              fill="#0a0f18" stroke="#3b82f6" strokeWidth="0.45" opacity="0.58" />
          ))}
          {/* Throttle body */}
          <rect x="8" y="120" width="20" height="28" rx="3"
            fill="#0a0f18" stroke="#3b82f6" strokeWidth="1.1" />
          <circle cx="18" cy="134" r="4.8" fill="#0a0f18" stroke="#60a5fa" strokeWidth="0.6" />
          <circle cx="18" cy="134" r="2" fill="#1d4ed8" opacity="0.35" />
        </g>

        {/* ════════════════════════════════════════════════════════════
            EXHAUST MANIFOLD — crimson-red, right side
        ════════════════════════════════════════════════════════════ */}
        <g filter="url(#eg-shadow-mid)">
          <path d="M 430 95 L 472 95 L 472 160 L 446 160 L 430 145 L 430 145 Z"
            fill="url(#eg-exhaust)" stroke="#ef4444" strokeWidth="1" opacity="0.92" />
          <path d="M 430 95 L 472 95 L 472 118 L 450 118 L 430 118 Z"
            fill="url(#eg-specular)" pointerEvents="none" opacity="0.45" />
          {[103, 113, 123, 133].map((y, i) => (
            <rect key={`ert-${i}`} x="430" y={y} width="25" height="5.5" rx="2.8"
              fill="#1a0a0a" stroke="#ef4444" strokeWidth="0.45" opacity="0.58" />
          ))}
          {/* Downpipe stub */}
          <rect x="470" y="120" width="20" height="28" rx="3"
            fill="#1a0a0a" stroke="#ef4444" strokeWidth="1.1" />
          <circle cx="480" cy="134" r="4.8" fill="#0a0f18" stroke="#f87171" strokeWidth="0.6" />
        </g>

        {/* ════════════════════════════════════════════════════════════
            TURBOCHARGER HOUSING — far right, crimson snail profile
        ════════════════════════════════════════════════════════════ */}
        <g filter="url(#eg-shadow-deep)">
          {/* Compressor housing volute */}
          <path d="M 488 184 A 44 40 0 1 1 487 272 A 30 26 0 1 0 488 184"
            fill="url(#eg-turbo)" stroke="#ef4444" strokeWidth="1.3" opacity="0.88" />
          <path d="M 488 184 A 44 40 0 1 1 487 272 A 30 26 0 1 0 488 184"
            fill="url(#eg-specular)" pointerEvents="none" opacity="0.28" />
          {/* Scroll throat ring */}
          <ellipse cx="487" cy="228" rx="19" ry="17"
            fill="none" stroke="#ef4444" strokeWidth="0.45" opacity="0.22" />
          {/* Turbine inlet pipe from exhaust */}
          <path d="M 472 150 Q 490 190, 487 220"
            stroke="#ef4444" strokeWidth="2.8" fill="none" opacity="0.48" strokeLinecap="round" />
          {/* Wastegate actuator */}
          <rect x="520" y="216" width="17" height="11" rx="2"
            fill="#0a0f18" stroke="#5a6578" strokeWidth="0.7" />
          <line x1="537" y1="221" x2="554" y2="221" stroke="#5a6578" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="556" cy="221" r="2.4" fill="#1e293b" stroke="#5a6578" strokeWidth="0.4" />
          {/* Charge pipe to intercooler */}
          <path d="M 438 228 Q 405 228, 390 212"
            stroke="#3b82f6" strokeWidth="2.2" fill="none" opacity="0.38" />
        </g>

        {/* ════════════════════════════════════════════════════════════
            ACCESSORY DRIVES — alternator, AC compressor, pulleys
        ════════════════════════════════════════════════════════════ */}
        {/* Alternator — front-left of engine */}
        <g filter="url(#eg-shadow-mid)">
          <ellipse cx="100" cy="230" rx="20" ry="24"
            fill="#0d1520" stroke="#4a5568" strokeWidth="1.2" />
          <ellipse cx="100" cy="230" rx="14" ry="17"
            fill="none" stroke="#334155" strokeWidth="0.5" opacity="0.5" />
          <circle cx="100" cy="230" r="5" fill="#0a0f18" stroke="#5a6578" strokeWidth="0.8" />
          <circle cx="100" cy="230" r="2" fill="#1e293b" />
          {/* Alternator mounting bracket */}
          <path d="M 100 254 L 100 280 L 115 280" stroke="#334155" strokeWidth="2" fill="none" />
        </g>
        {/* Serpentine belt path (simplified) */}
        <path d="M 100 210 Q 140 195, 172 195"
          stroke="#334155" strokeWidth="1.8" fill="none" opacity="0.4" />
        <path d="M 100 250 Q 140 265, 172 265"
          stroke="#334155" strokeWidth="1.8" fill="none" opacity="0.4" />

        {/* ════════════════════════════════════════════════════════════
            RECIPROCATING PISTONS + CON RODS + CRANKSHAFT
        ════════════════════════════════════════════════════════════ */}
        {/* Cylinder bore outlines */}
        {[172, 245, 330, 400].map((cx, i) => (
          <rect key={`bore-${i}`} x={cx - 23} y="150" width="46" height="108" rx="3"
            fill="#060a12" stroke="#1a202c" strokeWidth="0.5" opacity="0.38" />
        ))}

        {/* Piston 1 — intake stroke (cobalt, mid-up) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite]" style={{ transformOrigin: '172px 255px' }}>
          <rect x="150" y="193" width="44" height="33" rx="4"
            fill="url(#eg-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.7" filter="url(#eg-glow-soft)" />
          {[201, 208, 215].map((y, i) => (
            <line key={`rp1l-${i}`} x1="152" y1={y} x2="192" y2={y} stroke="#1e3a8a" strokeWidth="0.55" />
          ))}
          <circle cx="172" cy="224" r="3.4" fill="#0a0f18" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="172" y1="224" x2="172" y2="288" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="172" y1="224" x2="172" y2="288" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="172" cy="292" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Piston 2 — compression (crimson, near TDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.35s]" style={{ transformOrigin: '245px 255px' }}>
          <rect x="223" y="175" width="44" height="33" rx="4"
            fill="url(#eg-piston-crimson)" stroke="#f87171" strokeWidth="0.7" filter="url(#eg-glow-soft)" />
          {[183, 190, 197].map((y, i) => (
            <line key={`rp2l-${i}`} x1="225" y1={y} x2="265" y2={y} stroke="#7f1d1d" strokeWidth="0.55" />
          ))}
          <circle cx="245" cy="204" r="3.4" fill="#0a0f18" stroke="#f87171" strokeWidth="0.7" />
          <line x1="245" y1="204" x2="245" y2="288" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="245" y1="204" x2="245" y2="288" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="245" cy="292" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Piston 3 — power stroke (cobalt, expanding down) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.7s]" style={{ transformOrigin: '330px 255px' }}>
          <rect x="308" y="215" width="44" height="33" rx="4"
            fill="url(#eg-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.7" filter="url(#eg-glow-soft)" />
          {[223, 230, 237].map((y, i) => (
            <line key={`rp3l-${i}`} x1="310" y1={y} x2="350" y2={y} stroke="#1e3a8a" strokeWidth="0.55" />
          ))}
          <circle cx="330" cy="244" r="3.4" fill="#0a0f18" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="330" y1="244" x2="330" y2="288" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="330" y1="244" x2="330" y2="288" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="330" cy="292" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Piston 4 — exhaust (crimson, near BDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_1.05s]" style={{ transformOrigin: '400px 255px' }}>
          <rect x="378" y="196" width="44" height="33" rx="4"
            fill="url(#eg-piston-crimson)" stroke="#f87171" strokeWidth="0.7" filter="url(#eg-glow-soft)" />
          {[204, 211, 218].map((y, i) => (
            <line key={`rp4l-${i}`} x1="380" y1={y} x2="420" y2={y} stroke="#7f1d1d" strokeWidth="0.55" />
          ))}
          <circle cx="400" cy="225" r="3.4" fill="#0a0f18" stroke="#f87171" strokeWidth="0.7" />
          <line x1="400" y1="225" x2="400" y2="288" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="400" y1="225" x2="400" y2="288" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="400" cy="292" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Crankshaft main journal rail */}
        <line x1="172" y1="292" x2="400" y2="292" stroke="#2d3748" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="172" y1="292" x2="400" y2="292" stroke="#4a5568" strokeWidth="1.8" strokeLinecap="round" opacity="0.28" />
        {/* Main bearing caps */}
        {[172, 245, 330, 400].map((x) => (
          <rect key={`bcap-${x}`} x={x - 9} y="296" width="18" height="13" rx="2"
            fill="#0a0f18" stroke="#2d3748" strokeWidth="0.6" />
        ))}

        {/* Oil pan — swept lower section */}
        <path d="M 105 355 L 415 355 L 405 386 Q 395 404, 375 404 L 145 404 Q 125 404, 115 386 Z"
          fill="#070b14" stroke="#2d3748" strokeWidth="1.1" filter="url(#eg-shadow-mid)" />
        <line x1="113" y1="376" x2="407" y2="376" stroke="#1a202c" strokeWidth="0.4" opacity="0.45" />
        <rect x="258" y="399" width="14" height="6" rx="1.5" fill="#2d3748" stroke="#4a5568" strokeWidth="0.4" />

        {/* ════════════════════════════════════════════════════════════
            OBD-II DIAGNOSTIC PORT — far left margin
        ════════════════════════════════════════════════════════════ */}
        <g filter="url(#eg-glow-soft)">
          <rect x="12" y="195" width="36" height="50" rx="5.5"
            fill="#070b14" stroke="#3b82f6" strokeWidth="1.2" />
          {[25, 34, 43, 52].map((x, i) => (
            <circle key={`p1r-${i}`} cx={x} cy="210" r="2.6"
              fill={i < 2 ? '#ef4444' : '#3b82f6'} stroke="#070b14" strokeWidth="0.3" />
          ))}
          {[25, 34, 43, 52].map((x, i) => (
            <circle key={`p2r-${i}`} cx={x} cy="228" r="2.6"
              fill={i < 2 ? '#fbbf24' : '#60a5fa'} stroke="#070b14" strokeWidth="0.3" />
          ))}
          {[18, 40].map((x) => [201, 238].map((y) => (
            <circle key={`ss-${x}-${y}`} cx={x} cy={y} r="1.3" fill="#334155" />
          )))}
        </g>

        {/* CAN bus signal traces into engine */}
        <path d="M 48 220 L 105 220" stroke="#3b82f6" strokeWidth="1.2" fill="none" opacity="0.65" />
        <path d="M 48 220 L 105 220" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.07" filter="url(#eg-glow-soft)" />
        <path d="M 48 233 L 105 233" stroke="#ef4444" strokeWidth="1.2" fill="none" opacity="0.65" />
        {/* Digital square-wave on CAN-H */}
        <polyline points="54,220 62,220 62,211 70,211 70,229 78,229 78,220 86,220 86,215 94,215"
          stroke="#60a5fa" strokeWidth="0.9" fill="none" opacity="0.55" />

        {/* ════════════════════════════════════════════════════════════
            SENSOR NODES
        ════════════════════════════════════════════════════════════ */}
        {/* CKP sensor */}
        <g filter="url(#eg-shadow-mid)">
          <rect x="84" y="295" width="15" height="22" rx="2.5"
            fill="#070b14" stroke="#fbbf24" strokeWidth="0.75" />
          <circle cx="91.5" cy="306" r="3.2" fill="#78350f" stroke="#fbbf24" strokeWidth="0.6" />
          <line x1="91.5" y1="295" x2="91.5" y2="286" stroke="#fbbf24" strokeWidth="0.6" opacity="0.36" />
        </g>
        {/* MAP sensor */}
        <g filter="url(#eg-shadow-mid)">
          <rect x="40" y="105" width="13" height="15" rx="2"
            fill="#070b14" stroke="#60a5fa" strokeWidth="0.65" />
          <line x1="53" y1="112" x2="82" y2="112" stroke="#3b82f6" strokeWidth="0.6" opacity="0.36" />
        </g>
        {/* Knock sensor */}
        <g filter="url(#eg-shadow-mid)">
          <rect x="244" y="357" width="17" height="10" rx="2"
            fill="#070b14" stroke="#ef4444" strokeWidth="0.55" />
          <line x1="252.5" y1="357" x2="252.5" y2="346" stroke="#ef4444" strokeWidth="0.6" opacity="0.36" />
        </g>

        {/* ════════════════════════════════════════════════════════════
            CIRCULAR TELEMETRY PEDESTAL — engine floats above it
        ════════════════════════════════════════════════════════════ */}
        {/* Pedestal base shadow */}
        <ellipse cx="280" cy="428" rx="155" ry="10" fill="#000" opacity="0.3" filter="url(#eg-glow-soft)" pointerEvents="none" />
        <g opacity="0.75">
          <ellipse cx="280" cy="425" rx="148" ry="16.5"
            fill="#070b14" stroke="#1e3a5f" strokeWidth="1" />
          <ellipse cx="280" cy="425" rx="133" ry="14"
            fill="none" stroke="#3b82f6" strokeWidth="0.35" opacity="0.25" />
          <ellipse cx="280" cy="425" rx="106" ry="10"
            fill="none" stroke="#334155" strokeWidth="0.3" opacity="0.25" />
          {/* Concentric ring glow */}
          <ellipse cx="280" cy="425" rx="148" ry="16.5"
            fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.06" filter="url(#eg-glow-med)" />
          {/* Radial spoke lines */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
            <line key={`spk-${i}`}
              x1={280 + 133 * Math.cos(deg * Math.PI / 180)}
              y1={425 + 14 * Math.sin(deg * Math.PI / 180)}
              x2={280 + 106 * Math.cos(deg * Math.PI / 180)}
              y2={425 + 10 * Math.sin(deg * Math.PI / 180)}
              stroke="#3b82f6" strokeWidth="0.28" opacity="0.18"
            />
          ))}
          {/* Center node */}
          <circle cx="280" cy="425" r="6" fill="#070b14" stroke="#3b82f6" strokeWidth="0.55" opacity="0.4" />
          <circle cx="280" cy="425" r="2" fill="#3b82f6" opacity="0.28" className="animate-pulse" />
        </g>
        {/* Glowing ring at engine-pedestal junction */}
        <ellipse cx="280" cy="360" rx="165" ry="4"
          fill="none" stroke="#3b82f6" strokeWidth="0.5" opacity="0.1"
          filter="url(#eg-glow-med)" />

        {/* ════════════════════════════════════════════════════════════
            AMBIENT PARTICLES — floating spark dots
        ════════════════════════════════════════════════════════════ */}
        <g opacity="0.3">
          <circle cx="70" cy="155" r="1" fill="#3b82f6" className="animate-pulse" />
          <circle cx="450" cy="145" r="1" fill="#ef4444" className="animate-pulse" />
          <circle cx="90" cy="300" r="0.8" fill="#fbbf24" className="animate-pulse" />
          <circle cx="440" cy="280" r="0.8" fill="#3b82f6" className="animate-pulse" />
          <circle cx="50" cy="230" r="1" fill="#60a5fa" className="animate-pulse" />
          <circle cx="460" cy="245" r="1" fill="#f87171" className="animate-pulse" />
          <circle cx="310" cy="130" r="0.7" fill="#fbbf24" className="animate-pulse" />
          <circle cx="220" cy="140" r="0.7" fill="#3b82f6" className="animate-pulse" />
        </g>
      </svg>
    </div>
  );
}
