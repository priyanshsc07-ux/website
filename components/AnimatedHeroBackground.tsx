'use client';

import { motion } from 'framer-motion';

export default function AnimatedHeroBackground() {
  const videoUrl = 'https://videotourl.com/videos/1779985441973-bc7fde6d-58fb-42ae-9b61-94cf23d8c3ba.mp4';

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {/* Video Background */}
      <div className="absolute inset-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            filter: 'brightness(0.4) saturate(0.9)',
          }}
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      </div>

      {/* Animated fade-in overlay for smooth entrance */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      >
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/60" />

        {/* Radial vignette for cinematic depth */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0.7) 100%)',
          }}
        />
      </motion.div>

      {/* Subtle animated light effects for luxury feel */}
      <motion.div
        className="absolute top-0 left-1/4 h-96 w-1/3 bg-gradient-to-b from-white/5 via-transparent to-transparent blur-3xl"
        animate={{
          opacity: [0.15, 0.4, 0.15],
          y: [0, -80, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute bottom-0 right-1/4 h-80 w-1/2 bg-gradient-to-t from-white/3 via-transparent to-transparent blur-3xl"
        animate={{
          opacity: [0.1, 0.3, 0.1],
          y: [0, 60, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 2,
        }}
      />

      {/* Subtle grain texture overlay for premium feel */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}npm run dev 
