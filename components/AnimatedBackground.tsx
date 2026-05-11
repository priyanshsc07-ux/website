'use client';

import { motion } from 'framer-motion';

type Particle = {
  left: string;
  top: string;
  xDrift: [number, number, number];
  duration: number;
  delay: number;
};

/** Fixed particle configs — avoids Math.random() so SSR and client markup match (no hydration errors). */
const PARTICLES: Particle[] = [
  { left: '12%', top: '18%', xDrift: [-6, 14, -6], duration: 17, delay: 0.2 },
  { left: '78%', top: '24%', xDrift: [0, -18, 0], duration: 21, delay: 1.1 },
  { left: '44%', top: '62%', xDrift: [-10, 8, -10], duration: 19, delay: 2.4 },
  { left: '88%', top: '71%', xDrift: [0, 12, 0], duration: 23, delay: 0.8 },
  { left: '22%', top: '84%', xDrift: [-12, 6, -12], duration: 20, delay: 3.2 },
  { left: '56%', top: '38%', xDrift: [0, -10, 0], duration: 18, delay: 1.7 },
];

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-black">
      {/* Base gradient layer */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-slate-950 to-black" />

      {/* Floating gradient orbs */}
      <motion.div
        className="absolute -top-1/2 -left-1/2 h-96 w-96 rounded-full bg-gradient-to-r from-slate-900/30 to-transparent blur-3xl"
        animate={{
          x: [0, 100, 0],
          y: [0, 50, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute top-1/4 -right-1/4 h-80 w-80 rounded-full bg-gradient-to-l from-slate-800/20 to-transparent blur-3xl"
        animate={{
          x: [0, -80, 0],
          y: [0, -60, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 2,
        }}
      />

      <motion.div
        className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-gradient-to-t from-slate-900/25 to-transparent blur-3xl"
        animate={{
          x: [0, 60, 0],
          y: [0, 80, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 4,
        }}
      />

      {/* Mesh grid with subtle glow */}
      <svg className="absolute inset-0 h-full w-full opacity-5" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(148, 163, 184, 0.3)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Animated light streaks */}
      <motion.div
        className="absolute top-0 left-1/4 h-1 w-1/2 bg-gradient-to-r from-transparent via-slate-500/30 to-transparent blur-md"
        animate={{
          y: [0, '100vh'],
          opacity: [0, 0.8, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 0,
        }}
      />

      <motion.div
        className="absolute top-0 right-1/3 h-1 w-1/3 bg-gradient-to-r from-transparent via-slate-400/20 to-transparent blur-md"
        animate={{
          y: [0, '100vh'],
          opacity: [0, 0.6, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 2,
        }}
      />

      {/* Subtle floating particles */}
      {PARTICLES.map((p, i) => (
        <motion.div
          key={i}
          className="absolute h-1 w-1 rounded-full bg-white/20 blur-sm"
          style={{
            left: p.left,
            top: p.top,
          }}
          animate={{
            y: [0, -100, 0],
            x: p.xDrift,
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: p.delay,
          }}
        />
      ))}

      {/* Soft glow wave effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-slate-800/10 via-transparent to-slate-900/10"
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}
