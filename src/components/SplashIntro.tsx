import React, { useState, useEffect } from 'react';

/**
 * Holographic Quantum Neural Matrix splash screen.
 * Displays diagnostic UI and dismisses after 3.2s.
 */
export default function SplashIntro() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem('vira_intro_seen')) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        sessionStorage.setItem('vira_intro_seen', 'true');
      }, 3200);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#050507] flex flex-col items-center justify-center overflow-hidden font-mono select-none animate-fade-out">
      {/* Background Glows */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent" />

      {/* Animated Matrix Ring */}
      <div className="absolute w-[600px] h-[600px] border border-cyan-500/20 rounded-full animate-spin-slow" />
      <div className="absolute w-[400px] h-[400px] border border-amber-500/10 rounded-full animate-spin-reverse" />

      {/* Title Content */}
      <div className="relative z-10 text-center">
        <h1 className="text-5xl sm:text-7xl font-black tracking-[0.3em] bg-gradient-to-b from-cyan-300 via-white to-amber-500 bg-clip-text text-transparent uppercase drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]">
          Vira Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-cyan-500/70 mt-6 uppercase tracking-[0.5em]">
          Global Vehicles Telemetry Hub [2010 - 2026]
        </p>
      </div>

      {/* Diagnostic Progress Bar */}
      <div className="relative z-10 mt-12 w-64 h-1 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-cyan-400 animate-progress" />
      </div>

      <style>{`
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes spin-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes progress { from { width: 0%; } to { width: 100%; } }
        @keyframes fade-out { 0% { opacity: 1; } 85% { opacity: 1; } 100% { opacity: 0; } }
        .animate-spin-slow { animation: spin-slow 10s linear infinite; }
        .animate-spin-reverse { animation: spin-reverse 8s linear infinite; }
        .animate-progress { animation: progress 3.2s linear forwards; }
        .animate-fade-out { animation: fade-out 3.2s forwards; }
      `}</style>
    </div>
  );
}
