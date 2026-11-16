import React, { useState, useEffect } from 'react';

const BOOT_LOGS = [
  "INITIALIZING VIRA TELEMETRY KERNEL...",
  "ESTABLISHING SECURE OBD-II LINK...",
  "LOADING 2010-2026 OEM DATABASE...",
  "SYSTEM OPTIMIZED // ACCESS GRANTED"
];

/**
 * High-end ECU Telemetry Boot Splash intro component.
 * Displays interactive boot logs, live telemetry wave, and progress bar,
 * dismissing after 3.6 seconds and remembering state in sessionStorage.
 */
export default function SplashIntro() {
  const [isVisible, setIsVisible] = useState(false);
  const [logIndex, setLogIndex] = useState(0);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem('vira_intro_seen');
    if (!hasSeen) {
      setIsVisible(true);

      const logInterval = setInterval(() => {
        setLogIndex(prev => (prev < BOOT_LOGS.length - 1 ? prev + 1 : prev));
      }, 750);

      const dismissTimer = setTimeout(() => {
        setIsVisible(false);
        sessionStorage.setItem('vira_intro_seen', 'true');
      }, 3600);

      return () => {
        clearInterval(logInterval);
        clearTimeout(dismissTimer);
      };
    }
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#050507] flex flex-col items-center justify-center font-mono select-none overflow-hidden animate-fade-out">
      {/* Ambient background glow & grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-950/30 via-[#050507]/90 to-[#050507] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />

      {/* Hyper-glassmorphic card */}
      <div className="relative z-10 bg-white/[0.02] backdrop-blur-2xl border border-white/10 rounded-3xl p-8 md:p-12 max-w-xl w-full mx-4 shadow-[0_0_60px_rgba(0,0,0,0.8)] flex flex-col items-center text-center">

        {/* Title & Subtitle */}
        <div className="mb-6">
          <h1 className="text-3xl sm:text-5xl font-black tracking-[0.2em] bg-gradient-to-r from-cyan-400 via-white to-amber-400 bg-clip-text text-transparent uppercase drop-shadow-[0_0_20px_rgba(34,211,238,0.4)]">
            Vira Intelligence
          </h1>
          <p className="text-[11px] sm:text-xs text-zinc-400 mt-2 uppercase tracking-[0.3em]">
            Global Vehicles Telemetry Hub [2010 - 2026]
          </p>
        </div>

        {/* Live ECU Heartbeat Telemetry Wave SVG */}
        <div className="w-full h-16 my-4 flex items-center justify-center relative overflow-hidden bg-black/40 border border-white/5 rounded-xl">
          <svg className="w-full h-full text-cyan-400 opacity-80 animate-pulse" viewBox="0 0 500 100" preserveAspectRatio="none">
            <path
              d="M0,50 L80,50 L95,20 L110,80 L125,35 L140,65 L155,50 L250,50 L265,10 L280,90 L295,40 L310,60 L325,50 L500,50"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-transparent to-[#050507] opacity-60 pointer-events-none" />
        </div>

        {/* Dynamic Boot Logs */}
        <div className="h-6 flex items-center justify-center my-2">
          <span className="text-xs text-cyan-400 font-mono tracking-widest animate-pulse">
            {"> "} {BOOT_LOGS[logIndex]}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-4">
          <div className="h-full bg-gradient-to-r from-cyan-500 to-amber-500 animate-progress" />
        </div>
      </div>

      <style>{`
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes fade-out {
          0% { opacity: 1; }
          85% { opacity: 1; }
          100% { opacity: 0; }
        }
        .animate-progress {
          animation: progress 3.6s linear forwards;
        }
        .animate-fade-out {
          animation: fade-out 3.6s forwards;
        }
      `}</style>
    </div>
  );
}
