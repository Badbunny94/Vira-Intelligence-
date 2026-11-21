import React from 'react';

/**
 * EngineDiagnosticVisual — borderless 3D-shaded mechanical engine sculpture.
 *
 * No outer card, no border, no background box. The SVG floats directly on the
 * midnight-navy page gradient.
 *
 * Palette: gunmetal (#1e293b / #334155 / #0f172a), cobalt blue (#1d4ed8 / #3b82f6),
 *          crimson red (#dc2626 / #ef4444), warm gold (#d97706 / #fbbf24).
 */
export default function EngineDiagnosticVisual() {
  return (
    <div className="w-full flex items-center justify-center" style={{ height: '500px' }}>
      <svg
        className="w-full"
        style={{ maxWidth: '520px', height: 'auto' }}
        viewBox="0 0 520 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="3D mechanical engine and OBD-II diagnostic sculpture"
      >
        <defs>
          {/* ── Metallic gradients ── */}
          <linearGradient id="eg-gunmetal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="45%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0d1520" />
          </linearGradient>
          <linearGradient id="eg-titanium" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4a5568" />
            <stop offset="50%" stopColor="#2d3748" />
            <stop offset="100%" stopColor="#1a202c" />
          </linearGradient>
          <linearGradient id="eg-cobalt" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="40%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eg-crimson" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="50%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="eg-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id="eg-piston-cobalt" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="30%" stopColor="#3b82f6" />
            <stop offset="70%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="eg-piston-crimson" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7f1d1d" />
            <stop offset="30%" stopColor="#ef4444" />
            <stop offset="70%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="eg-intake" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0d1520" />
          </linearGradient>
          <linearGradient id="eg-exhaust" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#1a0a0a" />
          </linearGradient>
          <linearGradient id="eg-specular" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.10" />
            <stop offset="40%" stopColor="#fff" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>

          {/* ── Filters ── */}
          <filter id="eg-shadow-deep" x="-20%" y="-10%" width="140%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor="#000" floodOpacity="0.7" />
          </filter>
          <filter id="eg-shadow-light" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.5" />
          </filter>
          <filter id="eg-glow-blue" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eg-glow-red" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="eg-glow-gold" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* ══ Background signal rings — ambient, no container ══ */}
        <g opacity="0.18">
          <circle cx="260" cy="255" r="225" fill="none" stroke="#3b82f6" strokeWidth="0.4" strokeDasharray="2 10" className="animate-[spin_65s_linear_infinite]" style={{ transformOrigin: '260px 255px' }} />
          <circle cx="260" cy="255" r="205" fill="none" stroke="#ef4444" strokeWidth="0.4" strokeDasharray="4 14" className="animate-[spin_50s_linear_infinite_reverse]" style={{ transformOrigin: '260px 255px' }} />
          <circle cx="260" cy="255" r="185" fill="none" stroke="#fbbf24" strokeWidth="0.4" strokeDasharray="1 7" className="animate-[spin_38s_linear_infinite]" style={{ transformOrigin: '260px 255px' }} />
        </g>

        {/* ══ ENGINE BLOCK ══ */}
        <rect x="90" y="155" width="340" height="200" rx="10"
          fill="url(#eg-gunmetal)" stroke="#475569" strokeWidth="1.2"
          filter="url(#eg-shadow-deep)" />
        <rect x="90" y="155" width="340" height="200" rx="10"
          fill="url(#eg-specular)" pointerEvents="none" />
        {/* Coolant passage lines */}
        {[205, 255, 305, 345].map((y, i) => (
          <line key={`bl-${i}`} x1="90" y1={y} x2="430" y2={y}
            stroke="#0d1520" strokeWidth="0.6" opacity="0.6" />
        ))}
        {/* Bore dividers */}
        {[160, 235, 320, 395].map((x, i) => (
          <line key={`blv-${i}`} x1={x} y1="155" x2={x} y2="355"
            stroke="#0d1520" strokeWidth="0.6" opacity="0.4" />
        ))}
        {/* Head bolts */}
        {[110, 145, 180, 215, 250, 285, 320, 355, 390, 415].map((x, i) => (
          <circle key={`bolt-${i}`} cx={x} cy="167" r="2.8"
            fill="#1a202c" stroke="#475569" strokeWidth="0.5" />
        ))}

        {/* ══ CYLINDER HEAD ══ */}
        <rect x="80" y="90" width="360" height="70" rx="8"
          fill="url(#eg-titanium)" stroke="#475569" strokeWidth="1.2"
          filter="url(#eg-shadow-deep)" />
        <rect x="80" y="90" width="360" height="70" rx="8"
          fill="url(#eg-specular)" pointerEvents="none" />
        {/* Heat fins */}
        {[103, 113, 123, 133].map((y, i) => (
          <line key={`fin-${i}`} x1="80" y1={y} x2="130" y2={y}
            stroke="#2d3748" strokeWidth="1.4" opacity="0.5" />
        ))}
        {/* Spark plug towers */}
        {[160, 235, 320, 395].map((cx, i) => (
          <g key={`sp-${i}`}>
            <rect x={cx - 6} y="75" width="12" height="18" rx="2"
              fill="#0d1520" stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="0.7" opacity="0.85" />
            <line x1={cx} y1="75" x2={cx} y2="63"
              stroke={i % 2 === 0 ? '#3b82f6' : '#ef4444'} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            <circle cx={cx} cy="60" r="2.5" fill="#0d1520" stroke={i % 2 === 0 ? '#60a5fa' : '#f87171'} strokeWidth="0.5" />
          </g>
        ))}
        {/* Valve cover bolts */}
        {[105, 140, 175, 210, 245, 280, 315, 350, 385, 420, 428].map((x, i) => (
          <circle key={`vcb-${i}`} cx={x} cy="125" r="2.6"
            fill="#1a202c" stroke="#475569" strokeWidth="0.5" />
        ))}

        {/* ══ DOHC CAM SPROCKETS ══ */}
        {/* Intake cam — left */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '180px 50px' }}>
          <circle cx="180" cy="50" r="30" fill="#0d1520" stroke="url(#eg-gold)" strokeWidth="3"
            strokeDasharray="6 3" filter="url(#eg-glow-gold)" />
          <circle cx="180" cy="50" r="11" fill="#78350f" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="180" cy="50" r="4" fill="#0d1520" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`ig-${i}`}
                x1={180 + 30 * Math.cos(deg * Math.PI / 180)}
                y1={50 + 30 * Math.sin(deg * Math.PI / 180)}
                x2={180 + 35 * Math.cos(deg * Math.PI / 180)}
                y2={50 + 35 * Math.sin(deg * Math.PI / 180)}
                stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Exhaust cam — right */}
        <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '340px 50px' }}>
          <circle cx="340" cy="50" r="30" fill="#0d1520" stroke="url(#eg-gold)" strokeWidth="3"
            strokeDasharray="6 3" filter="url(#eg-glow-gold)" />
          <circle cx="340" cy="50" r="11" fill="#78350f" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="340" cy="50" r="4" fill="#0d1520" />
          {Array.from({ length: 20 }, (_, i) => {
            const deg = i * 18;
            return (
              <line key={`eg-${i}`}
                x1={340 + 30 * Math.cos(deg * Math.PI / 180)}
                y1={50 + 30 * Math.sin(deg * Math.PI / 180)}
                x2={340 + 35 * Math.cos(deg * Math.PI / 180)}
                y2={50 + 35 * Math.sin(deg * Math.PI / 180)}
                stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
            );
          })}
        </g>
        {/* Tensioner pulley */}
        <g className="animate-[spin_7s_linear_infinite_reverse]" style={{ transformOrigin: '260px 18px' }}>
          <circle cx="260" cy="18" r="15" fill="#0d1520" stroke="#475569" strokeWidth="2" />
          <circle cx="260" cy="18" r="5.5" fill="#1a202c" stroke="#334155" strokeWidth="0.8" />
          <circle cx="260" cy="18" r="2" fill="#0d1520" />
        </g>
        {/* Timing belt */}
        <path d="M 150 50 L 150 18 M 150 50 L 150 82 M 370 50 L 370 18 M 370 50 L 370 82 M 150 82 Q 260 98, 370 82"
          stroke="#334155" strokeWidth="2.5" fill="none" strokeDasharray="5 2.5" opacity="0.45" />
        <path d="M 150 18 Q 260 0, 370 18"
          stroke="#334155" strokeWidth="2.5" fill="none" strokeDasharray="5 2.5" opacity="0.45" />

        {/* ══ INTAKE MANIFOLD — cobalt ══ */}
        <g filter="url(#eg-shadow-light)">
          <path d="M 48 100 L 80 100 L 80 148 L 58 148 L 48 162 L 26 162 L 26 100 Z"
            fill="url(#eg-intake)" stroke="#3b82f6" strokeWidth="1" opacity="0.9" />
          <path d="M 48 100 L 80 100 L 80 148 L 58 148 L 48 162 L 26 162 L 26 100 Z"
            fill="url(#eg-specular)" pointerEvents="none" opacity="0.45" />
          {[108, 118, 128, 138].map((y, i) => (
            <rect key={`ir-${i}`} x="26" y={y} width="24" height="5.5" rx="2.8"
              fill="#0d1520" stroke="#3b82f6" strokeWidth="0.5" opacity="0.55" />
          ))}
          <rect x="8" y="126" width="20" height="28" rx="3"
            fill="#0d1520" stroke="#3b82f6" strokeWidth="1.1" />
          <circle cx="18" cy="140" r="5" fill="#0d1520" stroke="#60a5fa" strokeWidth="0.6" />
        </g>

        {/* ══ EXHAUST MANIFOLD — crimson ══ */}
        <g filter="url(#eg-shadow-light)">
          <path d="M 440 100 L 472 100 L 472 162 L 450 162 L 440 148 L 440 148 Z"
            fill="url(#eg-exhaust)" stroke="#ef4444" strokeWidth="1" opacity="0.9" />
          <path d="M 440 100 L 472 100 L 472 148 L 450 148 L 440 162 L 440 162 Z"
            fill="url(#eg-specular)" pointerEvents="none" opacity="0.35" />
          {[108, 118, 128, 138].map((y, i) => (
            <rect key={`er-${i}`} x="440" y={y} width="24" height="5.5" rx="2.8"
              fill="#1a0a0a" stroke="#ef4444" strokeWidth="0.5" opacity="0.55" />
          ))}
          <rect x="470" y="126" width="20" height="28" rx="3"
            fill="#1a0a0a" stroke="#ef4444" strokeWidth="1.1" />
          <circle cx="480" cy="140" r="5" fill="#0d1520" stroke="#f87171" strokeWidth="0.6" />
        </g>

        {/* ══ TURBOCHARGER — far right ══ */}
        <g filter="url(#eg-shadow-deep)">
          <path d="M 488 185 A 46 42 0 1 1 487 273 A 32 28 0 1 0 488 185"
            fill="url(#eg-crimson)" stroke="#ef4444" strokeWidth="1.3" opacity="0.85" />
          <path d="M 488 185 A 46 42 0 1 1 487 273 A 32 28 0 1 0 488 185"
            fill="url(#eg-specular)" pointerEvents="none" opacity="0.3" />
          <ellipse cx="487" cy="230" rx="20" ry="18"
            fill="none" stroke="#ef4444" strokeWidth="0.5" opacity="0.22" />
          {/* Turbine inlet pipe */}
          <path d="M 472 150 Q 490 190, 487 220"
            stroke="#ef4444" strokeWidth="2.8" fill="none" opacity="0.48" strokeLinecap="round" />
          {/* Wastegate */}
          <rect x="520" y="218" width="17" height="11" rx="2"
            fill="#0d1520" stroke="#475569" strokeWidth="0.7" />
          <line x1="537" y1="223" x2="554" y2="223" stroke="#475569" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="556" cy="223" r="2.5" fill="#1a202c" stroke="#475569" strokeWidth="0.4" />
          {/* Charge pipe */}
          <path d="M 438 230 Q 405 230, 390 212"
            stroke="#3b82f6" strokeWidth="2.3" fill="none" opacity="0.38" />
        </g>

        {/* ══ PISTONS + CRANKSHAFT ══ */}
        {/* Cylinder bores */}
        {[160, 235, 320, 395].map((cx, i) => (
          <rect key={`bore-${i}`} x={cx - 25} y="155" width="50" height="110" rx="3"
            fill="#060a12" stroke="#1a202c" strokeWidth="0.5" opacity="0.4" />
        ))}

        {/* Piston 1 — intake (cobalt) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite]" style={{ transformOrigin: '160px 255px' }}>
          <rect x="138" y="192" width="44" height="34" rx="4"
            fill="url(#eg-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.7" filter="url(#eg-glow-blue)" />
          {[200, 207, 214].map((y, i) => (
            <line key={`rp1-${i}`} x1="140" y1={y} x2="180" y2={y} stroke="#1e3a8a" strokeWidth="0.6" />
          ))}
          <circle cx="160" cy="223" r="3.6" fill="#0d1520" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="160" y1="223" x2="160" y2="288" stroke="#94a3b8" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="160" y1="223" x2="160" y2="288" stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" opacity="0.28" />
          <circle cx="160" cy="292" r="7" fill="#0d1520" stroke="#475569" strokeWidth="1.1" />
        </g>

        {/* Piston 2 — compression (crimson) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.35s]" style={{ transformOrigin: '235px 255px' }}>
          <rect x="213" y="174" width="44" height="34" rx="4"
            fill="url(#eg-piston-crimson)" stroke="#f87171" strokeWidth="0.7" filter="url(#eg-glow-red)" />
          {[182, 189, 196].map((y, i) => (
            <line key={`rp2-${i}`} x1="215" y1={y} x2="255" y2={y} stroke="#7f1d1d" strokeWidth="0.6" />
          ))}
          <circle cx="235" cy="203" r="3.6" fill="#0d1520" stroke="#f87171" strokeWidth="0.7" />
          <line x1="235" y1="203" x2="235" y2="288" stroke="#94a3b8" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="235" y1="203" x2="235" y2="288" stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" opacity="0.28" />
          <circle cx="235" cy="292" r="7" fill="#0d1520" stroke="#475569" strokeWidth="1.1" />
        </g>

        {/* Piston 3 — power (cobalt) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_0.7s]" style={{ transformOrigin: '320px 255px' }}>
          <rect x="298" y="215" width="44" height="34" rx="4"
            fill="url(#eg-piston-cobalt)" stroke="#60a5fa" strokeWidth="0.7" filter="url(#eg-glow-blue)" />
          {[223, 230, 237].map((y, i) => (
            <line key={`rp3-${i}`} x1="300" y1={y} x2="340" y2={y} stroke="#1e3a8a" strokeWidth="0.6" />
          ))}
          <circle cx="320" cy="244" r="3.6" fill="#0d1520" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="320" y1="244" x2="320" y2="288" stroke="#94a3b8" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="320" y1="244" x2="320" y2="288" stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" opacity="0.28" />
          <circle cx="320" cy="292" r="7" fill="#0d1520" stroke="#475569" strokeWidth="1.1" />
        </g>

        {/* Piston 4 — exhaust (crimson) */}
        <g className="animate-[pulse_1.4s_ease-in-out_infinite_1.05s]" style={{ transformOrigin: '395px 255px' }}>
          <rect x="373" y="195" width="44" height="34" rx="4"
            fill="url(#eg-piston-crimson)" stroke="#f87171" strokeWidth="0.7" filter="url(#eg-glow-red)" />
          {[203, 210, 217].map((y, i) => (
            <line key={`rp4-${i}`} x1="375" y1={y} x2="415" y2={y} stroke="#7f1d1d" strokeWidth="0.6" />
          ))}
          <circle cx="395" cy="224" r="3.6" fill="#0d1520" stroke="#f87171" strokeWidth="0.7" />
          <line x1="395" y1="224" x2="395" y2="288" stroke="#94a3b8" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="395" y1="224" x2="395" y2="288" stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" opacity="0.28" />
          <circle cx="395" cy="292" r="7" fill="#0d1520" stroke="#475569" strokeWidth="1.1" />
        </g>

        {/* Crankshaft rail */}
        <line x1="160" y1="292" x2="395" y2="292" stroke="#2d3748" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="160" y1="292" x2="395" y2="292" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" opacity="0.28" />
        {/* Bearing caps */}
        {[160, 235, 320, 395].map((x) => (
          <rect key={`bc-${x}`} x={x - 9} y="296" width="18" height="13" rx="2"
            fill="#0d1520" stroke="#2d3748" strokeWidth="0.6" />
        ))}

        {/* Oil pan */}
        <path d="M 90 355 L 430 355 L 420 385 Q 410 402, 390 402 L 130 402 Q 110 402, 100 385 Z"
          fill="#070b14" stroke="#2d3748" strokeWidth="1.1" filter="url(#eg-shadow-light)" />
        <line x1="98" y1="374" x2="422" y2="374" stroke="#1a202c" strokeWidth="0.4" opacity="0.5" />
        <rect x="258" y="397" width="14" height="6" rx="1.5" fill="#2d3748" stroke="#475569" strokeWidth="0.4" />

        {/* ══ OBD-II PORT — far left ══ */}
        <g filter="url(#eg-glow-blue)">
          <rect x="14" y="195" width="40" height="55" rx="6"
            fill="#070b14" stroke="#3b82f6" strokeWidth="1.3" />
          {[28, 38, 48, 58].map((x, i) => (
            <circle key={`p1r-${i}`} cx={x} cy="210" r="2.8"
              fill={i < 2 ? '#ef4444' : '#3b82f6'} stroke="#070b14" strokeWidth="0.3" />
          ))}
          {[28, 38, 48, 58].map((x, i) => (
            <circle key={`p2r-${i}`} cx={x} cy="230" r="2.8"
              fill={i < 2 ? '#fbbf24' : '#60a5fa'} stroke="#070b14" strokeWidth="0.3" />
          ))}
          {[20, 46].map((x) => [202, 243].map((y) => (
            <circle key={`ss-${x}-${y}`} cx={x} cy={y} r="1.4" fill="#334155" />
          )))}
        </g>

        {/* CAN bus traces */}
        <path d="M 54 225 L 90 225" stroke="#3b82f6" strokeWidth="1.3" fill="none" opacity="0.68" />
        <path d="M 54 225 L 90 225" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.08" filter="url(#eg-glow-blue)" />
        <path d="M 54 238 L 90 238" stroke="#ef4444" strokeWidth="1.3" fill="none" opacity="0.68" />
        <polyline points="60,225 68,225 68,216 76,216 76,234 84,234 84,225 88,225"
          stroke="#60a5fa" strokeWidth="1" fill="none" opacity="0.6" />

        {/* ══ SENSOR NODES ══ */}
        {/* CKP */}
        <g filter="url(#eg-shadow-light)">
          <rect x="86" y="295" width="17" height="24" rx="2.5"
            fill="#070b14" stroke="#fbbf24" strokeWidth="0.8" />
          <circle cx="94.5" cy="307" r="3.5" fill="#78350f" stroke="#fbbf24" strokeWidth="0.6" />
          <line x1="94.5" y1="295" x2="94.5" y2="284" stroke="#fbbf24" strokeWidth="0.7" opacity="0.38" />
        </g>
        {/* MAP */}
        <g filter="url(#eg-shadow-light)">
          <rect x="44" y="106" width="15" height="17" rx="2"
            fill="#070b14" stroke="#60a5fa" strokeWidth="0.7" />
          <line x1="59" y1="114" x2="80" y2="114" stroke="#3b82f6" strokeWidth="0.7" opacity="0.4" />
        </g>
        {/* Knock */}
        <g filter="url(#eg-shadow-light)">
          <rect x="250" y="357" width="19" height="11" rx="2"
            fill="#070b14" stroke="#ef4444" strokeWidth="0.6" />
          <line x1="259.5" y1="357" x2="259.5" y2="344" stroke="#ef4444" strokeWidth="0.7" opacity="0.4" />
        </g>

        {/* ══ TELEMETRY PEDESTAL ══ */}
        <g opacity="0.7">
          <ellipse cx="260" cy="418" rx="148" ry="17"
            fill="none" stroke="#1e3a5f" strokeWidth="1.1" />
          <ellipse cx="260" cy="418" rx="134" ry="14"
            fill="#070b14" stroke="#3b82f6" strokeWidth="0.4" opacity="0.3" />
          <ellipse cx="260" cy="418" rx="106" ry="10"
            fill="none" stroke="#334155" strokeWidth="0.4" opacity="0.28" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
            <line key={`sp-${i}`}
              x1={260 + 134 * Math.cos(deg * Math.PI / 180)}
              y1={418 + 14 * Math.sin(deg * Math.PI / 180)}
              x2={260 + 106 * Math.cos(deg * Math.PI / 180)}
              y2={418 + 10 * Math.sin(deg * Math.PI / 180)}
              stroke="#3b82f6" strokeWidth="0.3" opacity="0.22"
            />
          ))}
          <circle cx="260" cy="418" r="6.5" fill="#070b14" stroke="#3b82f6" strokeWidth="0.6" opacity="0.45" />
          <circle cx="260" cy="418" r="2.3" fill="#3b82f6" opacity="0.3" className="animate-pulse" />
        </g>

        {/* Ambient glow line at base */}
        <ellipse cx="260" cy="358" rx="165" ry="4.5"
          fill="none" stroke="#3b82f6" strokeWidth="0.5" opacity="0.12"
          filter="url(#eg-glow-blue)" />
      </svg>
    </div>
  );
}
