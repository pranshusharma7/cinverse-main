'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export const BackgroundMesh: React.FC = () => {
  const [heroAccent, setHeroAccent] = useState<{ primary: string; secondary: string }>({
    primary: 'rgba(122, 36, 43, 0.08)',
    secondary: 'rgba(194, 120, 48, 0.06)',
  });

  // Zero-re-render GPU-accelerated parallax for desktop pointers
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 45, damping: 20 });
  const smoothY = useSpring(rawY, { stiffness: 45, damping: 20 });

  const orb1X = useTransform(smoothX, (v) => v * 0.8);
  const orb1Y = useTransform(smoothY, (v) => v * 0.8);
  const orb2X = useTransform(smoothX, (v) => v * -0.6);
  const orb2Y = useTransform(smoothY, (v) => v * -0.6);
  const orb3X = useTransform(smoothX, (v) => v * 0.5);
  const orb3Y = useTransform(smoothY, (v) => v * 0.5);

  useEffect(() => {
    const handleHeroColor = (e: CustomEvent<{ primary?: string; secondary?: string }>) => {
      if (e.detail?.primary && e.detail?.secondary) {
        setHeroAccent({
          primary: e.detail.primary,
          secondary: e.detail.secondary,
        });
      }
    };

    window.addEventListener('hero_color_changed', handleHeroColor as EventListener);

    // Only track mouse parallax on fine-pointer devices (PC/laptop)
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const handleMouseMove = (e: MouseEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 20);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 20);
    };

    if (isFinePointer) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    return () => {
      window.removeEventListener('hero_color_changed', handleHeroColor as EventListener);
      if (isFinePointer) {
        window.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [rawX, rawY]);

  return (
    <div className="fixed inset-0 pointer-events-none -z-50 overflow-hidden bg-[#FAF6F0] transition-colors duration-1000 select-none">
      {/* Subtle organic linen grain/paper gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(#E8DFD5_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />

      {/* Warm Ambient Orb 1: Terracotta Sunlit Halo */}
      <motion.div
        className="absolute -top-24 -left-24 w-[360px] sm:w-[600px] h-[360px] sm:h-[600px] rounded-full blur-[80px] sm:blur-[120px] animate-breathing-glow will-change-transform"
        style={{
          backgroundColor: heroAccent.primary,
          x: orb1X,
          y: orb1Y,
        }}
      />

      {/* Warm Ambient Orb 2: Champagne & Linen Glow (Top Right) */}
      <motion.div
        className="absolute top-1/6 -right-24 w-[400px] sm:w-[680px] h-[400px] sm:h-[680px] rounded-full blur-[90px] sm:blur-[140px] will-change-transform"
        style={{
          backgroundColor: heroAccent.secondary,
          x: orb2X,
          y: orb2Y,
          animation: 'warmBreathingGlow 14s ease-in-out infinite alternate',
        }}
      />

      {/* Warm Ambient Orb 3: Soft Alabaster Bottom Bloom */}
      <motion.div
        className="absolute -bottom-32 left-1/3 w-[420px] sm:w-[720px] h-[320px] sm:h-[500px] rounded-full bg-amber-100/30 blur-[90px] sm:blur-[130px] will-change-transform"
        style={{
          x: orb3X,
          y: orb3Y,
        }}
      />
    </div>
  );
};
