import React, { useState, useEffect } from 'react';

/**
 * Cinematic full-screen intro overlay.
 * Dismisses after 2.5s and remembers state in sessionStorage.
 */
export default function SplashIntro() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenSplash = sessionStorage.getItem('hasSeenSplash');
    if (!hasSeenSplash) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        sessionStorage.setItem('hasSeenSplash', 'true');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#050507] flex flex-col items-center justify-center animate-fade-out">
      <div className="relative">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-[0.2em] bg-gradient-to-r from-white via-cyan-400 to-white bg-clip-text text-transparent uppercase animate-pulse">
          Vira Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 font-mono mt-4 uppercase tracking-[0.4em] text-center">
          Global Vehicles Telemetry Hub [2010 - 2026]
        </p>
      </div>
      <style>{`
        @keyframes fade-out {
          0% { opacity: 1; }
          80% { opacity: 1; }
          100% { opacity: 0; }
        }
        .animate-fade-out {
          animation: fade-out 2.5s forwards;
        }
      `}</style>
    </div>
  );
}
