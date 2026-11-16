import React from 'react';

/**
 * Hyper-glassmorphic ambient background with smooth radial gradient blobs.
 */
export default function TelemetryBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050507]">
      {/* Primary ambient glow */}
      <div className="bg-gradient-to-tr from-rose-600/25 via-orange-500/20 to-transparent blur-[140px] absolute inset-0 opacity-70" />

      {/* Secondary accent blobs for depth */}
      <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-rose-600/15 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[70%] h-[70%] bg-orange-500/10 blur-[150px] rounded-full" />

      {/* Subtle grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03]"
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
    </div>
  );
}
