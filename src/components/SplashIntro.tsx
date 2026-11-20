import React, { useState, useEffect, useRef } from 'react';
import LiquidGlassSurface from './LiquidGlassSurface';

const BOOT_LOGS = [
  "INITIALIZING VIRA 3D QUANTUM TELEMETRY KERNEL...",
  "CALIBRATING PARTICLE VORTEX & MESH TOPOLOGY...",
  "ESTABLISHING SECURE OBD-II / CAN-BUS PROTOCOL...",
  "LOADING 2010-2026 GLOBAL OEM PARTS DATABASE...",
  "SYSTEM OPTIMIZED // ACCESS GRANTED"
];

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
}

/**
 * Splash Intro component for Vira Intelligence.
 * Shows a liquid glass-rendered boot screen with particle vortex animation,
 * sessionStorage persistence, and auto-dismissal after ~3.8s.
 */
export default function SplashIntro() {
  const [isVisible, setIsVisible] = useState(false);
  const [logIndex, setLogIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
      }, 4200);

      return () => {
        clearInterval(logInterval);
        clearTimeout(dismissTimer);
      };
    }
  }, []);

  // 3D Particle Vortex Canvas Animation
  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particleCount = 180;
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * width,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        vz: Math.random() * 2 + 1,
        size: Math.random() * 2 + 0.8,
        color: Math.random() > 0.3 ? 'rgba(239, 68, 68, 0.8)' : 'rgba(255, 255, 255, 0.9)'
      });
    }

    let angle = 0;

    const render = () => {
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);

      angle += 0.008;
      const cx = width / 2;
      const cy = height / 2;

      particles.forEach(p => {
        p.z -= p.vz;
        if (p.z <= 0) {
          p.z = width;
          p.x = (Math.random() - 0.5) * width;
          p.y = (Math.random() - 0.5) * height;
        }

        // Rotate around center
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const rx = p.x * cos - p.y * sin;
        const ry = p.x * sin + p.y * cos;

        const k = 400 / (400 + p.z);
        const px = rx * k + cx;
        const py = ry * k + cy;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const size = Math.max(0.1, p.size * k * 2);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();

          // Connect nearby particles for vortex mesh effect
          particles.forEach(p2 => {
            const k2 = 400 / (400 + p2.z);
            const px2 = p2.x * k2 + cx;
            const py2 = p2.y * k2 + cy;
            const dist = Math.hypot(px - px2, py - py2);
            if (dist < 50) {
              ctx.strokeStyle = `rgba(239, 68, 68, ${0.15 * (1 - dist / 50)})`;
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px2, py2);
              ctx.stroke();
            }
          });
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <LiquidGlassSurface
      refraction={true}
      frost={true}
      interactive={false}
      className="h-full w-full"
    >
      <div className="fixed inset-0 z-50 bg-[#050507] flex flex-col items-center justify-center font-mono select-none overflow-hidden animate-fade-out">
        {/* 3D Particle Vortex Canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />

        {/* Radial ambient vignette overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_20%,_#050507_90%)] pointer-events-none z-1" />

        {/* Hyper-glassmorphic Central Card */}
        <div className="relative z-10 bg-white/[0.03] backdrop-blur-2xl border border-red-500/30 rounded-3xl p-10 md:p-14 max-w-xl w-full mx-4 shadow-[0_0_100px_rgba(0,0,0,0.95)] flex flex-col items-center text-center">

          {/* Title & Subtitle */}
          <div className="mb-6">
            <h1 className="text-3xl sm:text-5xl font-black tracking-[0.25em] bg-gradient-to-r from-red-500 via-white to-red-400 bg-clip-text text-transparent uppercase drop-shadow-[0_0_25px_rgba(239,68,68,0.5)]">
              Vira Intelligence
            </h1>
            <p className="text-[11px] sm:text-xs text-red-400/80 mt-3 uppercase tracking-[0.35em]">
              Global Vehicles Telemetry Hub [2010 - 2026]
            </p>
          </div>

          {/* Live ECU Telemetry Wave SVG */}
          <div className="w-full h-16 my-4 flex items-center justify-center relative overflow-hidden bg-black/60 border border-red-500/20 rounded-xl shadow-inner">
            <svg className="w-full h-full text-red-500 opacity-90 animate-pulse" viewBox="0 0 500 100" preserveAspectRatio="none">
              <path
                d="M0,50 L70,50 L85,15 L100,85 L115,30 L130,70 L145,50 L240,50 L255,5 L270,95 L285,35 L300,65 L315,50 L500,50"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-transparent to-[#050507] opacity-70 pointer-events-none" />
          </div>

          {/* Dynamic Boot Logs */}
          <div className="h-6 flex items-center justify-center my-3">
            <span className="text-xs text-red-400 font-mono tracking-widest animate-pulse">
              {"> "} {BOOT_LOGS[logIndex]}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-4 border border-red-500/20">
            <div className="h-full bg-gradient-to-r from-red-600 via-rose-400 to-white animate-progress" />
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
            animation: progress 4s linear forwards;
          }
          .animate-fade-out {
            animation: fade-out 4s forwards;
          }
        `}</style>
      </div>
    </LiquidGlassSurface>
  );
}