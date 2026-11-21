import React from 'react';

/**
 * EngineDiagnosticVisual — photorealistic 3D-shaded automotive engine on a
 * glowing telemetry pedestal, floating on midnight-navy.
 *
 * No outer border, no container box — the SVG renders directly onto the page
 * gradient like a museum sculpture.
 *
 * Visual anatomy (matching reference):
 *  · Inline-4 engine block with cobalt-blue intake & crimson-red exhaust side
 *  · Dual DOHC cam sprockets with gold teeth & chain path
 *  · Four reciprocating pistons with polished connecting rods
 *  · Turbocharger snail housing (right) with hot-side / cold-side piping
 *  · Oil pan, main bearing caps, spark plug wires
 *  · OBD-II diagnostic port + CAN-bus signal waveforms
 *  · Circular telemetry pedestal with concentric glowing rings underneath
 *  · Ambient red/blue rim-light halos behind the engine
 */
export default function EngineDiagnosticVisual() {
  return (
    <div className="w-full flex items-center justify-center" style={{ height: '520px' }}>
      <svg
        className="w-full"
        style={{ maxWidth: '560px', height: 'auto' }}
        viewBox="0 0 560 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="3D mechanical engine and OBD-II diagnostic sculpture"
      >
        <defs>
          {/* ── Core metallic gradients ── */}
          <linearGradient id="eng-block" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3a4a5e" />
            <stop offset="35%" stopColor="#1e2d3d" />
            <stop offset="100%" stopColor="#0a1018" />
          </linearGradient>
          <linearGradient id="eng-head" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4a5568" />
            <stop offset="50%" stopColor="#2d3748" />
            <stop offset="100%" stopColor="#151f2e" />
          </linearGradient>
          <linearGradient id="eng-intake" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="35%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eng-exhaust" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="40%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="eng-turbo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>
          <linearGradient id="eng-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="30%" stopColor="#fbbf24" />
            <stop offset="70%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id="eng-piston-cobalt" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="25%" stopColor="#3b82f6" />
            <stop offset="75%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eng-piston-crimson" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7f1d1d" />
            <stop offset="25%" stopColor="#ef4444" />
            <stop offset="75%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="eng-specular" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="35%" stopColor="#fff" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="eng-rim-blue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="eng-rim-red" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>

          {/* ── Filters ── */}
          <filter id="eng-shadow-deep" x="-25%" y="-10%" width="150%" height="130%">
            <feDropShadow dx="0" dy="12" stdDeviation="20" floodColor="#000" floodOpacity="0.75" />
          </filter>
          <filter id="eng-shadow-mid" x="-15%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#000" floodOpacity="0.55" />
          </filter>
          <filter id="eng-glow-blue" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eng-glow-red" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eng-glow-gold" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eng-ambient" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="40" />
          </filter>
        </defs>

        {/* ══════════════════════════════════════════════════════════
            AMBIENT RIM LIGHT — red left, blue right (behind engine)
        ══════════════════════════════════════════════════════════ */}
        <ellipse cx="260" cy="240" rx="160" ry="140"
          fill="url(#eng-rim-red)" opacity="0.25" filter="url(#eng-ambient)" pointerEvents="none" />
        <ellipse cx="300" cy="240" rx="140" ry="130"
          fill="url(#eng-rim-blue)" opacity="0.2" filter="url(#eng-ambient)" pointerEvents="none" />

        {/* ══════════════════════════════════════════════════════════
            BACKGROUND TELEMETRY RINGS — faint, ambient spin
        ══════════════════════════════════════════════════════════ */}
        <g opacity="0.15">
          <circle cx="260" cy="260" r="235" fill="none" stroke="#3b82f6" strokeWidth="0.4"
            strokeDasharray="2 10" className="animate-[spin_70s_linear_infinite]" style={{ transformOrigin: '260px 260px' }} />
          <circle cx="260" cy="260" r="215" fill="none" stroke="#ef4444" strokeWidth="0.4"
            strokeDasharray="4 14" className="animate-[spin_55s_linear_infinite_reverse]" style={{ transformOrigin: '260px 260px' }} />
          <circle cx="260" cy="260" r="195" fill="none" stroke="#fbbf24" strokeWidth="0.4"
            strokeDasharray="1 7" className="animate-[spin_40s_linear_infinite]" style={{ transformOrigin: '260px 260px' }} />
        </g>

        {/* ══════════════════════════════════════════════════════════
            ENGINE BLOCK — main cast-iron body
        ══════════════════════════════════════════════════════════ */}
        <rect x="100" y="148" width="310" height="210" rx="9"
          fill="url(#eng-block)" stroke="#4a5568" strokeWidth="1.3"
          filter="url(#eng-shadow-deep)" />
        {/* Specular sheen across top of block */}
        <rect x="100" y="148" width="310" height="100" rx="9"
          fill="url(#eng-specular)" pointerEvents="none" />
        {/* Water jacket groove lines */}
        {[195, 248, 300, 340].map((y, i) => (
          <line key={`wj-${i}`} x1="100" y1={y} x2="410" y2={y}
            stroke="#0d1825" strokeWidth="0.7" opacity="0.55" />
        ))}
        {/* Cylinder bore divider ribs */}
        {[168, 240, 325, 395].map((x, i) => (
          <line key={`rdv-${i}`} x1={x} y1="148" x2={x} y2="358"
            stroke="#0d1825" strokeWidth="0.7" opacity="0.4" />
        ))}
        {/* Head bolt circles along top edge */}
        {[118, 150, 182, 214, 246, 278, 310, 342, 374, 398].map((x, i) => (
          <circle key={`hbolt-${i}`} cx={x} cy="160" r="2.8"
            fill="#1a202c" stroke="#4a5568" strokeWidth="0.6" />
        ))}

        {/* ══════════════════════════════════════════════════════════
            CYLINDER HEAD — dark aluminum with fin detail
        ══════════════════════════════════════════════════════════ */}
        <rect x="90" y="82" width="330" height="70" rx="7"
          fill="url(#eng-head)" stroke="#4a5568" strokeWidth="1.3"
          filter="url(#eng-shadow-deep)" />
        <rect x="90" y="82" width="330" height="35" rx="7"
          fill="url(#eng-specular)" pointerEvents="none" />
        {/* Valve cover heat-dissipation fins */}
        {[95, 105, 115, 125, 135].map((y, i) => (
          <line key={`vcfin-${i}`} x1="90" y1={y} x2="140" y2={y}
            stroke="#2d3748" strokeWidth="1.6" opacity="0.45" />
        ))}
        {/* Spark plug wire towers (colored by bank) */}
        {[168, 240, 325, 395].map((cx, i) => (
          <g key={`spw-${i}`}>
            <rect x={cx - 5.5} y="66" width="11" height="18" rx="2"
              fill="#0d1520" stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="0.7" opacity="0.85" />
            <line x1={cx} y1="66" x2={cx} y2="54"
              stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            <circle cx={cx} cy="51" r="2.4" fill="#0d1520"
              stroke={i % 2 === 0 ? '#60a5fa' : '#f87171'} strokeWidth="0.5" />
          </g>
        ))}
        {/* Valve cover bolts */}
        {[112, 148, 184, 220, 256, 292, 328, 364, 400].map((x, i) => (
          <circle key={`vcbolt-${i}`} cx={x} cy="117" r="2.5"
            fill="#1a202c" stroke="#4a5568" strokeWidth="0.5" />
        ))}

        {/* ══════════════════════════════════════════════════════════
            DOHC CAM SPROCKETS — gold, meshing, rotating
        ══════════════════════════════════════════════════════════ */}
        {/* Intake cam gear — left */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '195px 48px' }}>
          <circle cx="195" cy="48" r="28" fill="#0a0f18" stroke="url(#eng-gold)" strokeWidth="3"
            strokeDasharray="5.5 2.8" filter="url(#eng-glow-gold)" />
          <circle cx="195" cy="48" r="10.5" fill="#78350f" stroke="#fbbf24" strokeWidth="1.1" />
          <circle cx="195" cy="48" r="3.5" fill="#0a0f18" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`igt-${i}`}
                x1={195 + 28 * Math.cos(deg * Math.PI / 180)}
                y1={48 + 28 * Math.sin(deg * Math.PI / 180)}
                x2={195 + 33 * Math.cos(deg * Math.PI / 180)}
                y2={48 + 33 * Math.sin(deg * Math.PI / 180)}
                stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Exhaust cam gear — right */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '345px 48px' }}>
          <circle cx="345" cy="48" r="28" fill="#0a0f18" stroke="url(#eng-gold)" strokeWidth="3"
            strokeDasharray="5.5 2.8" filter="url(#eng-glow-gold)" />
          <circle cx="345" cy="48" r="10.5" fill="#78350f" stroke="#fbbf24" strokeWidth="1.1" />
          <circle cx="345" cy="48" r="3.5" fill="#0a0f18" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`egt-${i}`}
                x1={345 + 28 * Math.cos(deg * Math.PI / 180)}
                y1={48 + 28 * Math.sin(deg * Math.PI / 180)}
                x2={345 + 33 * Math.cos(deg * Math.PI / 180)}
                y2={48 + 33 * Math.sin(deg * Math.PI / 180)}
                stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Idler / tensioner pulley — center-top */}
        <g className="animate-[spin_7s_linear_infinite_reverse]" style={{ transformOrigin: '270px 16px' }}>
          <circle cx="270" cy="16" r="14" fill="#0a0f18" stroke="#4a5568" strokeWidth="2" />
          <circle cx="270" cy="16" r="5.5" fill="#1e293b" stroke="#334155" strokeWidth="0.7" />
          <circle cx="270" cy="16" r="2" fill="#0a0f18" />
        </g>
        {/* Timing belt path */}
        <path d="M 167 48 L 167 16 M 167 48 L 167 78 M 373 48 L 373 16 M 373 48 L 373 78 M 167 78 Q 270 94, 373 78"
          stroke="#334155" strokeWidth="2.3" fill="none" strokeDasharray="4.5 2.2" opacity="0.48" />
        <path d="M 167 16 Q 270 -2, 373 16"
          stroke="#334155" strokeWidth="2.3" fill="none" strokeDasharray="4.5 2.2" opacity="0.48" />

        {/* ══════════════════════════════════════════════════════════
            INTAKE MANIFOLD — cobalt-blue plenum, left side
        ══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-shadow-mid)">
          {/* Main plenum body */}
          <path d="M 52 92 L 90 92 L 90 142 L 64 142 L 52 156 L 28 156 L 28 92 Z"
            fill="url(#eng-intake)" stroke="#3b82f6" strokeWidth="1" opacity="0.92" />
          {/* Specular on plenum */}
          <path d="M 52 92 L 90 92 L 90 115 L 70 115 L 52 115 Z"
            fill="url(#eng-specular)" pointerEvents="none" opacity="0.55" />
          {/* Runner tubes */}
          {[100, 110, 120, 130].map((y, i) => (
            <rect key={`irt-${i}`} x="28" y={y} width="25" height="5.5" rx="2.8"
              fill="#0a0f18" stroke="#3b82f6" strokeWidth="0.45" opacity="0.58" />
          ))}
          {/* Throttle body */}
          <rect x="10" y="118" width="20" height="28" rx="3"
            fill="#0a0f18" stroke="#3b82f6" strokeWidth="1.1" />
          <circle cx="20" cy="132" r="4.8" fill="#0a0f18" stroke="#60a5fa" strokeWidth="0.6" />
          <circle cx="20" cy="132" r="2" fill="#1d4ed8" opacity="0.4" />
        </g>

        {/* ══════════════════════════════════════════════════════════
            EXHAUST MANIFOLD — crimson-red, right side
        ══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-shadow-mid)">
          <path d="M 418 92 L 456 92 L 456 156 L 432 156 L 418 142 L 418 142 Z"
            fill="url(#eng-exhaust)" stroke="#ef4444" strokeWidth="1" opacity="0.92" />
          <path d="M 418 92 L 456 92 L 456 115 L 436 115 L 418 115 Z"
            fill="url(#eng-specular)" pointerEvents="none" opacity="0.42" />
          {[100, 110, 120, 130].map((y, i) => (
            <rect key={`ert-${i}`} x="418" y={y} width="25" height="5.5" rx="2.8"
              fill="#1a0a0a" stroke="#ef4444" strokeWidth="0.45" opacity="0.58" />
          ))}
          {/* Downpipe stub */}
          <rect x="454" y="118" width="20" height="28" rx="3"
            fill="#1a0a0a" stroke="#ef4444" strokeWidth="1.1" />
          <circle cx="464" cy="132" r="4.8" fill="#0a0f18" stroke="#f87171" strokeWidth="0.6" />
        </g>

        {/* ══════════════════════════════════════════════════════════
            TURBOCHARGER HOUSING — far right, crimson snail profile
        ══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-shadow-deep)">
          {/* Compressor housing — volute shape */}
          <path d="M 476 182 A 44 40 0 1 1 475 268 A 30 26 0 1 0 476 182"
            fill="url(#eng-turbo)" stroke="#ef4444" strokeWidth="1.3" opacity="0.88" />
          <path d="M 476 182 A 44 40 0 1 1 475 268 A 30 26 0 1 0 476 182"
            fill="url(#eng-specular)" pointerEvents="none" opacity="0.28" />
          {/* Scroll throat ring */}
          <ellipse cx="475" cy="226" rx="19" ry="17"
            fill="none" stroke="#ef4444" strokeWidth="0.45" opacity="0.22" />
          {/* Turbine inlet pipe from exhaust manifold */}
          <path d="M 456 148 Q 474 188, 475 218"
            stroke="#ef4444" strokeWidth="2.8" fill="none" opacity="0.48" strokeLinecap="round" />
          {/* Wastegate actuator body + arm */}
          <rect x="508" y="214" width="17" height="11" rx="2"
            fill="#0a0f18" stroke="#4a5568" strokeWidth="0.7" />
          <line x1="525" y1="219" x2="542" y2="219" stroke="#4a5568" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="544" cy="219" r="2.4" fill="#1e293b" stroke="#4a5568" strokeWidth="0.4" />
          {/* Charge pipe to intercooler */}
          <path d="M 428 226 Q 395 226, 382 210"
            stroke="#3b82f6" strokeWidth="2.2" fill="none" opacity="0.38" />
        </g>

        {/* ══════════════════════════════════════════════════════════
            RECIPROCATING PISTONS + CON RODS + CRANKSHAFT
        ══════════════════════════════════════════════════════════ */}
        {/* Cylinder bore outlines */}
        {[168, 240, 325, 395].map((cx, i) => (
          <rect key={`bore-${i}`} x={cx - 24} y="148" width="48" height="112" rx="3"
            fill="#060a12" stroke="#1a202c" strokeWidth="0.5" opacity="0.4" />
        ))}

        {/* Piston 1 — intake stroke (cobalt, mid-up) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite]" style={{ transformOrigin: '168px 252px' }}>
          <rect x="147" y="190" width="42" height="32" rx="4"
            fill="url(#eng-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.7" filter="url(#eng-glow-blue)" />
          {[198, 205, 212].map((y, i) => (
            <line key={`rp1l-${i}`} x1="149" y1={y} x2="187" y2={y} stroke="#1e3a8a" strokeWidth="0.55" />
          ))}
          <circle cx="168" cy="221" r="3.4" fill="#0a0f18" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="168" y1="221" x2="168" y2="285" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="168" y1="221" x2="168" y2="285" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="168" cy="289" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Piston 2 — compression (crimson, near TDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.35s]" style={{ transformOrigin: '240px 252px' }}>
          <rect x="219" y="172" width="42" height="32" rx="4"
            fill="url(#eng-piston-crimson)" stroke="#f87171" strokeWidth="0.7" filter="url(#eng-glow-red)" />
          {[180, 187, 194].map((y, i) => (
            <line key={`rp2l-${i}`} x1="221" y1={y} x2="259" y2={y} stroke="#7f1d1d" strokeWidth="0.55" />
          ))}
          <circle cx="240" cy="201" r="3.4" fill="#0a0f18" stroke="#f87171" strokeWidth="0.7" />
          <line x1="240" y1="201" x2="240" y2="285" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="240" y1="201" x2="240" y2="285" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="240" cy="289" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Piston 3 — power stroke (cobalt, expanding down) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.7s]" style={{ transformOrigin: '325px 252px' }}>
          <rect x="304" y="212" width="42" height="32" rx="4"
            fill="url(#eng-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.7" filter="url(#eng-glow-blue)" />
          {[220, 227, 234].map((y, i) => (
            <line key={`rp3l-${i}`} x1="306" y1={y} x2="344" y2={y} stroke="#1e3a8a" strokeWidth="0.55" />
          ))}
          <circle cx="325" cy="241" r="3.4" fill="#0a0f18" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="325" y1="241" x2="325" y2="285" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="325" y1="241" x2="325" y2="285" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="325" cy="289" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Piston 4 — exhaust (crimson, near BDC) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_1.05s]" style={{ transformOrigin: '395px 252px' }}>
          <rect x="374" y="193" width="42" height="32" rx="4"
            fill="url(#eng-piston-crimson)" stroke="#f87171" strokeWidth="0.7" filter="url(#eng-glow-red)" />
          {[201, 208, 215].map((y, i) => (
            <line key={`rp4l-${i}`} x1="376" y1={y} x2="414" y2={y} stroke="#7f1d1d" strokeWidth="0.55" />
          ))}
          <circle cx="395" cy="222" r="3.4" fill="#0a0f18" stroke="#f87171" strokeWidth="0.7" />
          <line x1="395" y1="222" x2="395" y2="285" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="395" y1="222" x2="395" y2="285" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          <circle cx="395" cy="289" r="6.8" fill="#0a0f18" stroke="#4a5568" strokeWidth="1" />
        </g>

        {/* Crankshaft main journal rail */}
        <line x1="168" y1="289" x2="395" y2="289" stroke="#2d3748" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="168" y1="289" x2="395" y2="289" stroke="#4a5568" strokeWidth="1.8" strokeLinecap="round" opacity="0.28" />
        {/* Main bearing caps */}
        {[168, 240, 325, 395].map((x) => (
          <rect key={`bcap-${x}`} x={x - 9} y="293" width="18" height="13" rx="2"
            fill="#0a0f18" stroke="#2d3748" strokeWidth="0.6" />
        ))}

        {/* Oil pan — swept lower section */}
        <path d="M 100 358 L 410 358 L 400 388 Q 390 406, 370 406 L 150 406 Q 130 406, 120 388 Z"
          fill="#070b14" stroke="#2d3748" strokeWidth="1.1" filter="url(#eng-shadow-mid)" />
        <line x1="108" y1="378" x2="402" y2="378" stroke="#1a202c" strokeWidth="0.4" opacity="0.45" />
        <rect x="255" y="401" width="14" height="6" rx="1.5" fill="#2d3748" stroke="#4a5568" strokeWidth="0.4" />

        {/* ══════════════════════════════════════════════════════════
            OBD-II DIAGNOSTIC PORT — far left margin
        ══════════════════════════════════════════════════════════ */}
        <g filter="url(#eng-glow-blue)">
          <rect x="14" y="192" width="38" height="52" rx="5.5"
            fill="#070b14" stroke="#3b82f6" strokeWidth="1.3" />
          {/* Pin row 1 */}
          {[27, 37, 47, 57].map((x, i) => (
            <circle key={`p1r-${i}`} cx={x} cy="207" r="2.7"
              fill={i < 2 ? '#ef4444' : '#3b82f6'} stroke="#070b14" strokeWidth="0.3" />
          ))}
          {/* Pin row 2 */}
          {[27, 37, 47, 57].map((x, i) => (
            <circle key={`p2r-${i}`} cx={x} cy="226" r="2.7"
              fill={i < 2 ? '#fbbf24' : '#60a5fa'} stroke="#070b14" strokeWidth="0.3" />
          ))}
          {/* Shell mounting screws */}
          {[20, 44].map((x) => [198, 238].map((y) => (
            <circle key={`ss-${x}-${y}`} cx={x} cy={y} r="1.3" fill="#334155" />
          )))}
        </g>

        {/* CAN bus signal traces into engine block */}
        <path d="M 52 222 L 100 222" stroke="#3b82f6" strokeWidth="1.3" fill="none" opacity="0.68" />
        <path d="M 52 222 L 100 222" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.08" filter="url(#eng-glow-blue)" />
        <path d="M 52 235 L 100 235" stroke="#ef4444" strokeWidth="1.3" fill="none" opacity="0.68" />
        {/* Digital square-wave on CAN-H */}
        <polyline points="58,222 66,222 66,213 74,213 74,231 82,231 82,222 90,222 90,217 96,217"
          stroke="#60a5fa" strokeWidth="0.9" fill="none" opacity="0.58" />

        {/* ══════════════════════════════════════════════════════════
            SENSOR NODES
        ══════════════════════════════════════════════════════════ */}
        {/* CKP sensor — lower-left block face */}
        <g filter="url(#eng-shadow-mid)">
          <rect x="86" y="292" width="16" height="24" rx="2.5"
            fill="#070b14" stroke="#fbbf24" strokeWidth="0.8" />
          <circle cx="94" cy="304" r="3.4" fill="#78350f" stroke="#fbbf24" strokeWidth="0.6" />
          <line x1="94" y1="292" x2="94" y2="282" stroke="#fbbf24" strokeWidth="0.6" opacity="0.38" />
        </g>
        {/* MAP sensor — intake manifold face */}
        <g filter="url(#eng-shadow-mid)">
          <rect x="42" y="102" width="14" height="16" rx="2"
            fill="#070b14" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="56" y1="110" x2="82" y2="110" stroke="#3b82f6" strokeWidth="0.65" opacity="0.38" />
        </g>
        {/* Knock sensor — block underside */}
        <g filter="url(#eng-shadow-mid)">
          <rect x="246" y="354" width="18" height="11" rx="2"
            fill="#070b14" stroke="#ef4444" strokeWidth="0.6" />
          <line x1="255" y1="354" x2="255" y2="342" stroke="#ef4444" strokeWidth="0.65" opacity="0.38" />
        </g>

        {/* ══════════════════════════════════════════════════════════
            CIRCULAR TELEMETRY PEDESTAL — engine floats above it
        ══════════════════════════════════════════════════════════ */}
        <g opacity="0.72">
          {/* Outer ring */}
          <ellipse cx="260" cy="422" rx="150" ry="17"
            fill="none" stroke="#1e3a5f" strokeWidth="1.1" />
          {/* Mid ring */}
          <ellipse cx="260" cy="422" rx="135" ry="14.5"
            fill="#070b14" stroke="#3b82f6" strokeWidth="0.4" opacity="0.28" />
          {/* Inner ring */}
          <ellipse cx="260" cy="422" rx="108" ry="10.5"
            fill="none" stroke="#334155" strokeWidth="0.35" opacity="0.28" />
          {/* Radial spoke lines */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
            <line key={`spk-${i}`}
              x1={260 + 135 * Math.cos(deg * Math.PI / 180)}
              y1={422 + 14.5 * Math.sin(deg * Math.PI / 180)}
              x2={260 + 108 * Math.cos(deg * Math.PI / 180)}
              y2={422 + 10.5 * Math.sin(deg * Math.PI / 180)}
              stroke="#3b82f6" strokeWidth="0.3" opacity="0.2"
            />
          ))}
          {/* Center node */}
          <circle cx="260" cy="422" r="6.5" fill="#070b14" stroke="#3b82f6" strokeWidth="0.6" opacity="0.4" />
          <circle cx="260" cy="422" r="2.2" fill="#3b82f6" opacity="0.3" className="animate-pulse" />
        </g>

        {/* Glow line where engine meets pedestal shadow plane */}
        <ellipse cx="260" cy="360" rx="168" ry="4"
          fill="none" stroke="#3b82f6" strokeWidth="0.5" opacity="0.12"
          filter="url(#eng-glow-blue)" />

        {/* ══════════════════════════════════════════════════════════
            SUBTLE PARTICLE / SPARK DOTS (ambient atmosphere)
        ══════════════════════════════════════════════════════════ */}
        <g opacity="0.35">
          <circle cx="80" cy="170" r="1" fill="#3b82f6" className="animate-pulse" />
          <circle cx="440" cy="160" r="1" fill="#ef4444" className="animate-pulse" />
          <circle cx="100" cy="310" r="0.8" fill="#fbbf24" className="animate-pulse" />
          <circle cx="430" cy="290" r="0.8" fill="#3b82f6" className="animate-pulse" />
          <circle cx="60" cy="240" r="1" fill="#60a5fa" className="animate-pulse" />
          <circle cx="460" cy="250" r="1" fill="#f87171" className="animate-pulse" />
        </g>
      </svg>
    </div>
  );
}
