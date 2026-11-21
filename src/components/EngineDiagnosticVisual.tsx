import React from 'react';

/**
 * EngineDiagnosticVisual — detailed dark gunmetal / cobalt-blue / crimson-red / gold
 * SVG automotive engine & OBD-II diagnostic telemetry illustration.
 *
 * Visual elements:
 *  · Two meshing DOHC camshaft sprockets (gold, rotating opposite directions)
 *  · Four reciprocating piston groups with connecting rods (cobalt + crimson)
 *  · Intake / exhaust manifold plenums and turbocharger housing
 *  · OBD-II diagnostic port with pulsing signal rings
 *  · Telemetry readouts (RPM, ECU state, Cam Timing, Oil Pressure)
 */
export default function EngineDiagnosticVisual() {
  return (
    <div className="relative w-full h-[480px] flex items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0d1117] via-[#0f1520] to-[#0a0f18] shadow-2xl">
      {/* Ambient glow layers */}
      <div className="absolute inset-0 pointer-events-none" />
      <div className="absolute top-[10%] left-[20%] w-[300px] h-[300px] rounded-full bg-blue-600/5 blur-[100px]" />
      <div className="absolute bottom-[10%] right-[15%] w-[200px] h-[200px] rounded-full bg-red-600/5 blur-[80px]" />

      {/* Outer telemetry concentric rings */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 800 480">
        <defs>
          {/* Gradients */}
          <linearGradient id="edv-cobalt" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e40af" />
          </linearGradient>
          <linearGradient id="edv-crimson" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
          <linearGradient id="edv-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="edv-gunmetal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="edv-manifold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Glow filters */}
          <filter id="edv-glow-blue" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="edv-glow-red" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="edv-glow-gold" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="edv-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.6" />
          </filter>

          {/* Piston stroke gradient */}
          <linearGradient id="edv-piston-cobalt" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e40af" />
          </linearGradient>
          <linearGradient id="edv-piston-crimson" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>

        {/* ===================== DIAGNOSTIC SIGNAL RINGS (outermost) ===================== */}
        <g opacity="0.35">
          <circle cx="400" cy="240" r="230" fill="none" stroke="#3b82f6" strokeWidth="0.5" strokeDasharray="2 8" className="animate-[spin_60s_linear_infinite]" style={{ transformOrigin: '400px 240px' }} />
          <circle cx="400" cy="240" r="210" fill="none" stroke="#ef4444" strokeWidth="0.5" strokeDasharray="4 12" className="animate-[spin_45s_linear_infinite_reverse]" style={{ transformOrigin: '400px 240px' }} />
          <circle cx="400" cy="240" r="190" fill="none" stroke="#fbbf24" strokeWidth="0.5" strokeDasharray="1 6" className="animate-[spin_30s_linear_infinite]" style={{ transformOrigin: '400px 240px' }} />
          <circle cx="400" cy="240" r="170" fill="none" stroke="#3b82f6" strokeWidth="0.8" strokeDasharray="20 10 5 10" opacity="0.5" className="animate-[spin_20s_linear_infinite_reverse]" style={{ transformOrigin: '400px 240px' }} />
        </g>

        {/* ===================== ENGINE BLOCK (gunmetal) ===================== */}
        {/* Main block body */}
        <rect x="220" y="145" width="360" height="210" rx="14" fill="url(#edv-gunmetal)" stroke="#475569" strokeWidth="1.5" filter="url(#edv-shadow)" />
        {/* Block cross-hatching / coolant passages */}
        <line x1="220" y1="195" x2="580" y2="195" stroke="#1e293b" strokeWidth="1" />
        <line x1="220" y1="245" x2="580" y2="245" stroke="#1e293b" strokeWidth="1" />
        <line x1="220" y1="295" x2="580" y2="295" stroke="#1e293b" strokeWidth="1" />
        <line x1="280" y1="145" x2="280" y2="355" stroke="#1e293b" strokeWidth="1" />
        <line x1="340" y1="145" x2="340" y2="355" stroke="#1e293b" strokeWidth="1" />
        <line x1="460" y1="145" x2="460" y2="355" stroke="#1e293b" strokeWidth="1" />
        <line x1="520" y1="145" x2="520" y2="355" stroke="#1e293b" strokeWidth="1" />

        {/* ===================== CYLINDER HEAD ===================== */}
        <rect x="210" y="80" width="380" height="70" rx="10" fill="url(#edv-manifold)" stroke="#475569" strokeWidth="1.5" filter="url(#edv-shadow)" />
        {/* Head bolt accents */}
        {[230, 300, 370, 440, 510, 570].map((x, i) => (
          <circle key={i} cx={x} cy="115" r="4" fill="#334155" stroke="#475569" strokeWidth="0.8" />
        ))}

        {/* ===================== DOHC CAMSHAFT SPROCKETS ===================== */}
        {/* Upper camshaft (intake side — left cluster) */}
        <g className="animate-[spin_8s_linear_infinite]" style={{ transformOrigin: '300px 65px' }}>
          <circle cx="300" cy="65" r="32" fill="#0f172a" stroke="url(#edv-gold)" strokeWidth="3" strokeDasharray="6 3" filter="url(#edv-glow-gold)" />
          <circle cx="300" cy="65" r="12" fill="#b45309" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="300" cy="65" r="4" fill="#0f172a" />
          {/* Teeth marks */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
            <line key={i} x1={300 + 32 * Math.cos(deg * Math.PI / 180)} y1={65 + 32 * Math.sin(deg * Math.PI / 180)} x2={300 + 37 * Math.cos(deg * Math.PI / 180)} y2={65 + 37 * Math.sin(deg * Math.PI / 180)} stroke="#fbbf24" strokeWidth="2" />
          ))}
        </g>
        {/* Lower camshaft (exhaust side — right cluster) */}
        <g className="animate-[spin_8s_linear_infinite]" style={{ transformOrigin: '500px 65px' }}>
          <circle cx="500" cy="65" r="32" fill="#0f172a" stroke="url(#edv-gold)" strokeWidth="3" strokeDasharray="6 3" filter="url(#edv-glow-gold)" />
          <circle cx="500" cy="65" r="12" fill="#b45309" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="500" cy="65" r="4" fill="#0f172a" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
            <line key={i} x1={500 + 32 * Math.cos(deg * Math.PI / 180)} y1={65 + 32 * Math.sin(deg * Math.PI / 180)} x2={500 + 37 * Math.cos(deg * Math.PI / 180)} y2={65 + 37 * Math.sin(deg * Math.PI / 180)} stroke="#fbbf24" strokeWidth="2" />
          ))}
        </g>
        {/* Intermediate idler / tensioner */}
        <g className="animate-[spin_6s_linear_infinite_reverse]" style={{ transformOrigin: '400px 30px' }}>
          <circle cx="400" cy="30" r="16" fill="#0f172a" stroke="#475569" strokeWidth="2" />
          <circle cx="400" cy="30" r="6" fill="#334155" />
        </g>
        {/* Timing belt path */}
        <path d="M 268 65 L 268 30 M 268 65 L 268 100 M 532 65 L 532 30 M 532 65 L 532 100 M 268 100 C 330 115, 470 115, 532 100" stroke="#475569" strokeWidth="2.5" fill="none" strokeDasharray="5 2" opacity="0.7" />
        <path d="M 268 30 C 330 15, 470 15, 532 30" stroke="#475569" strokeWidth="2.5" fill="none" strokeDasharray="5 2" opacity="0.7" />

        {/* ===================== INTAKE MANIFOLD (left side, cobalt) ===================== */}
        <g filter="url(#edv-shadow)">
          <path d="M 155 90 L 210 90 L 210 140 L 175 140 L 155 160 L 130 160 L 130 90 Z" fill="url(#edv-manifold)" stroke="#3b82f6" strokeWidth="1" opacity="0.9" />
          {/* Runner tubes */}
          {[140, 155, 170, 185].map((y, i) => (
            <rect key={i} x="130" y={y} width="25" height="6" rx="3" fill="#1e293b" stroke="#3b82f6" strokeWidth="0.5" opacity="0.6" />
          ))}
          {/* Throttle body */}
          <rect x="110" y="120" width="22" height="30" rx="4" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.2" />
          <circle cx="121" cy="135" r="6" fill="#0f172a" stroke="#3b82f6" strokeWidth="0.8" />
        </g>

        {/* ===================== EXHAUST MANIFOLD (right side, crimson) ===================== */}
        <g filter="url(#edv-shadow)">
          <path d="M 590 90 L 645 90 L 645 160 L 620 160 L 600 140 L 590 140 Z" fill="url(#edv-manifold)" stroke="#ef4444" strokeWidth="1" opacity="0.9" />
          {[100, 115, 130, 145].map((y, i) => (
            <rect key={i} x="590" y={y} width="25" height="6" rx="3" fill="#1e293b" stroke="#ef4444" strokeWidth="0.5" opacity="0.6" />
          ))}
          {/* Downpipe stub */}
          <rect x="638" y="120" width="22" height="30" rx="4" fill="#1e293b" stroke="#ef4444" strokeWidth="1.2" />
          <circle cx="649" cy="135" r="6" fill="#0f172a" stroke="#ef4444" strokeWidth="0.8" />
        </g>

        {/* ===================== TURBOCHARGER HOUSING (bottom-right) ===================== */}
        <g filter="url(#edv-shadow)">
          {/* Compressor housing (snail shape — simplified) */}
          <ellipse cx="680" cy="260" rx="42" ry="38" fill="#0f172a" stroke="#ef4444" strokeWidth="1.5" opacity="0.85" />
          <ellipse cx="680" cy="260" rx="28" ry="25" fill="none" stroke="#ef4444" strokeWidth="0.8" opacity="0.4" />
          {/* Turbine inlet pipe from exhaust manifold */}
          <path d="M 645 160 Q 660 200, 680 222" stroke="#ef4444" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
          {/* Wastegate actuator */}
          <rect x="710" y="245" width="18" height="12" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
          <line x1="728" y1="251" x2="745" y2="251" stroke="#475569" strokeWidth="1.5" />
          {/* Charge pipe to intercooler routing */}
          <path d="M 638 260 Q 600 260, 580 240" stroke="#3b82f6" strokeWidth="2.5" fill="none" opacity="0.5" />
        </g>

        {/* ===================== RECIPROCATING PISTONS (4 cylinders) ===================== */}
        {/* Cylinder bores outline */}
        {[260, 340, 460, 540].map((cx, i) => (
          <rect key={i} x={cx - 28} y="145" width="56" height="120" rx="4" fill="#0a0f18" stroke="#1e293b" strokeWidth="0.8" opacity="0.6" />
        ))}

        {/* Piston 1 — intake stroke (cobalt, moving up) */}
        <g className="animate-[pulse_1.2s_ease-in-out_infinite]" style={{ transformOrigin: '260px 260px' }}>
          <rect x="235" y="195" width="50" height="38" rx="5" fill="url(#edv-piston-cobalt)" stroke="#60a5fa" strokeWidth="1" filter="url(#edv-glow-blue)" />
          {/* Ring grooves */}
          <line x1="237" y1="203" x2="283" y2="203" stroke="#1e40af" strokeWidth="0.8" />
          <line x1="237" y1="210" x2="283" y2="210" stroke="#1e40af" strokeWidth="0.8" />
          <line x1="237" y1="217" x2="283" y2="217" stroke="#1e40af" strokeWidth="0.8" />
          {/* Wrist pin */}
          <circle cx="260" cy="225" r="4" fill="#1e293b" stroke="#60a5fa" strokeWidth="1" />
          {/* Connecting rod */}
          <line x1="260" y1="225" x2="260" y2="290" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          <line x1="260" y1="225" x2="260" y2="290" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
          {/* Crankpin journal */}
          <circle cx="260" cy="295" r="8" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Piston 2 — compression stroke (crimson, near TDC) */}
        <g className="animate-[pulse_1.2s_ease-in-out_infinite_0.3s]" style={{ transformOrigin: '340px 260px' }}>
          <rect x="315" y="175" width="50" height="38" rx="5" fill="url(#edv-piston-crimson)" stroke="#f87171" strokeWidth="1" filter="url(#edv-glow-red)" />
          <line x1="317" y1="183" x2="363" y2="183" stroke="#991b1b" strokeWidth="0.8" />
          <line x1="317" y1="190" x2="363" y2="190" stroke="#991b1b" strokeWidth="0.8" />
          <line x1="317" y1="197" x2="363" y2="197" stroke="#991b1b" strokeWidth="0.8" />
          <circle cx="340" cy="205" r="4" fill="#1e293b" stroke="#f87171" strokeWidth="1" />
          <line x1="340" y1="205" x2="340" y2="290" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          <line x1="340" y1="205" x2="340" y2="290" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
          <circle cx="340" cy="295" r="8" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Piston 3 — power stroke (cobalt, expanding down) */}
        <g className="animate-[pulse_1.2s_ease-in-out_infinite_0.6s]" style={{ transformOrigin: '460px 260px' }}>
          <rect x="435" y="220" width="50" height="38" rx="5" fill="url(#edv-piston-cobalt)" stroke="#60a5fa" strokeWidth="1" filter="url(#edv-glow-blue)" />
          <line x1="437" y1="228" x2="483" y2="228" stroke="#1e40af" strokeWidth="0.8" />
          <line x1="437" y1="235" x2="483" y2="235" stroke="#1e40af" strokeWidth="0.8" />
          <line x1="437" y1="242" x2="483" y2="242" stroke="#1e40af" strokeWidth="0.8" />
          <circle cx="460" cy="250" r="4" fill="#1e293b" stroke="#60a5fa" strokeWidth="1" />
          <line x1="460" y1="250" x2="460" y2="290" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          <line x1="460" y1="250" x2="460" y2="290" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
          <circle cx="460" cy="295" r="8" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Piston 4 — exhaust stroke (crimson, near BDC) */}
        <g className="animate-[pulse_1.2s_ease-in-out_infinite_0.9s]" style={{ transformOrigin: '540px 260px' }}>
          <rect x="515" y="200" width="50" height="38" rx="5" fill="url(#edv-piston-crimson)" stroke="#f87171" strokeWidth="1" filter="url(#edv-glow-red)" />
          <line x1="517" y1="208" x2="563" y2="208" stroke="#991b1b" strokeWidth="0.8" />
          <line x1="517" y1="215" x2="563" y2="215" stroke="#991b1b" strokeWidth="0.8" />
          <line x1="517" y1="222" x2="563" y2="222" stroke="#991b1b" strokeWidth="0.8" />
          <circle cx="540" cy="230" r="4" fill="#1e293b" stroke="#f87171" strokeWidth="1" />
          <line x1="540" y1="230" x2="540" y2="290" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          <line x1="540" y1="230" x2="540" y2="290" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
          <circle cx="540" cy="295" r="8" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        </g>

        {/* Crankshaft main journals (common rail) */}
        <line x1="260" y1="295" x2="540" y2="295" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <line x1="260" y1="295" x2="540" y2="295" stroke="#475569" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        {/* Main bearing caps */}
        {[260, 340, 460, 540].map((x) => (
          <rect key={x} x={x - 10} y="298" width="20" height="14" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="0.8" />
        ))}

        {/* Oil pan */}
        <path d="M 220 355 L 580 355 L 570 390 Q 560 405, 540 405 L 260 405 Q 240 405, 230 390 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        <text x="400" y="388" textAnchor="middle" fontSize="8" fill="#475569" fontFamily="monospace" letterSpacing="0.1em">OIL PAN</text>
        {/* Drain plug */}
        <rect x="393" y="400" width="14" height="6" rx="1" fill="#334155" stroke="#475569" strokeWidth="0.5" />

        {/* ===================== OBD-II DIAGNOSTIC PORT (left side) ===================== */}
        <g filter="url(#edv-glow-blue)">
          {/* Port body */}
          <rect x="60" y="200" width="44" height="60" rx="6" fill="#0f172a" stroke="#3b82f6" strokeWidth="1.5" />
          {/* Pin row 1 */}
          {[75, 87, 99, 111].map((x, i) => (
            <circle key={`p1-${i}`} cx={x} cy="215" r="3" fill={i < 2 ? '#ef4444' : '#3b82f6'} stroke="#0f172a" strokeWidth="0.5" />
          ))}
          {/* Pin row 2 */}
          {[75, 87, 99, 111].map((x, i) => (
            <circle key={`p2-${i}`} cx={x} cy="235" r="3" fill={i < 2 ? '#fbbf24' : '#60a5fa'} stroke="#0f172a" strokeWidth="0.5" />
          ))}
          {/* Connector shell screws */}
          <circle cx="68" cy="208" r="1.5" fill="#475569" />
          <circle cx="96" cy="208" r="1.5" fill="#475569" />
          <circle cx="68" cy="252" r="1.5" fill="#475569" />
          <circle cx="96" cy="252" r="1.5" fill="#475569" />
        </g>

        {/* OBD-II signal trace lines (CAN bus) */}
        <path d="M 104 230 L 155 230" stroke="#3b82f6" strokeWidth="1.5" fill="none" opacity="0.7" />
        <path d="M 104 230 L 155 230" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.15" filter="url(#edv-glow-blue)" />
        {/* Data waveform on CAN-H */}
        <polyline points="110,230 118,230 118,222 126,222 126,238 134,238 134,230 142,230 142,226 150,226 150,230" stroke="#60a5fa" strokeWidth="1" fill="none" opacity="0.6" />

        {/* ===================== SENSOR NODES ===================== */}
        {/* Crankshaft position sensor */}
        <g>
          <rect x="215" y="310" width="18" height="28" rx="3" fill="#0f172a" stroke="#fbbf24" strokeWidth="1" />
          <circle cx="224" cy="324" r="4" fill="#b45309" stroke="#fbbf24" strokeWidth="0.8" />
          <line x1="233" y1="324" x2="260" y2="324" stroke="#fbbf24" strokeWidth="1" opacity="0.5" />
        </g>
        {/* MAP sensor on intake manifold */}
        <g>
          <rect x="170" y="100" width="16" height="20" rx="2" fill="#0f172a" stroke="#60a5fa" strokeWidth="1" />
          <line x1="186" y1="110" x2="210" y2="110" stroke="#3b82f6" strokeWidth="1" opacity="0.5" />
        </g>
        {/* Knock sensor on block */}
        <g>
          <rect x="390" y="355" width="20" height="14" rx="2" fill="#0f172a" stroke="#ef4444" strokeWidth="0.8" />
          <line x1="400" y1="355" x2="400" y2="340" stroke="#ef4444" strokeWidth="1" opacity="0.5" />
        </g>

        {/* ===================== TELEMTRY READOUT BADGES ===================== */}
        <g fontFamily="monospace" fontSize="10" fontWeight="600">
          {/* RPM gauge badge */}
          <rect x="620" y="60" width="120" height="28" rx="5" fill="#0f172a" stroke="#3b82f6" strokeWidth="0.8" opacity="0.9" />
          <circle cx="635" cy="74" r="3" fill="#3b82f6" className="animate-pulse" />
          <text x="644" y="78" fill="#60a5fa">RPM 3,450</text>
          <text x="720" y="78" fill="#475569">Hz</text>

          {/* ECU status */}
          <rect x="620" y="96" width="120" height="28" rx="5" fill="#0f172a" stroke="#22c55e" strokeWidth="0.8" opacity="0.9" />
          <circle cx="635" cy="110" r="3" fill="#22c55e" />
          <text x="644" y="114" fill="#4ade80">ECU OK</text>

          {/* Cam timing advance */}
          <rect x="620" y="132" width="120" height="28" rx="5" fill="#0f172a" stroke="#fbbf24" strokeWidth="0.8" opacity="0.9" />
          <circle cx="635" cy="146" r="3" fill="#fbbf24" />
          <text x="644" y="150" fill="#fbbf24">CAM +12.4°</text>

          {/* Oil pressure */}
          <rect x="620" y="168" width="120" height="28" rx="5" fill="#0f172a" stroke="#ef4444" strokeWidth="0.8" opacity="0.9" />
          <circle cx="635" cy="182" r="3" fill="#ef4444" className="animate-pulse" />
          <text x="644" y="186" fill="#f87171">OIL 4.2 BAR</text>

          {/* Coolant temp */}
          <rect x="620" y="204" width="120" height="28" rx="5" fill="#0f172a" stroke="#3b82f6" strokeWidth="0.8" opacity="0.9" />
          <circle cx="635" cy="218" r="3" fill="#3b82f6" />
          <text x="644" y="222" fill="#60a5fa">TEMP 92°C</text>

          {/* lambda / AFR */}
          <rect x="620" y="240" width="120" height="28" rx="5" fill="#0f172a" stroke="#a78bfa" strokeWidth="0.8" opacity="0.9" />
          <circle cx="635" cy="254" r="3" fill="#a78bfa" />
          <text x="644" y="258" fill="#c4b5fd">AFR 14.7:1</text>
        </g>

        {/* ===================== DIAGNOSTIC PIN LABELS ===================== */}
        <g fontFamily="monospace" fontSize="7" fill="#475569">
          <text x="48" y="200">OBD-II</text>
          <text x="48" y="212">PORT</text>
          <text x="48" y="270" fill="#60a5fa">CAN-H</text>
          <text x="48" y="280" fill="#f87171">CAN-L</text>
        </g>

        {/* ===================== DECORATIVE GRID ===================== */}
        <g opacity="0.04" stroke="#fff" strokeWidth="0.5">
          {Array.from({ length: 20 }, (_, i) => (
            <line key={`h${i}`} x1="50" y1={80 + i * 20} x2="750" y2={80 + i * 20} />
          ))}
          {Array.from({ length: 35 }, (_, i) => (
            <line key={`v${i}`} x1={50 + i * 20} y1="60" x2={50 + i * 20} y2="420" />
          ))}
        </g>
      </svg>

      {/* Bottom status bar */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[10px]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-green-400">ONLINE</span>
          </span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-500">CAN BUS v2.0</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-600">DTC:</span>
          <span className="text-green-400 font-bold">NONE</span>
          <span className="text-zinc-600 ml-2">|</span>
          <span className="text-zinc-500">CYL 1-4 SYNC</span>
        </div>
      </div>
    </div>
  );
}
