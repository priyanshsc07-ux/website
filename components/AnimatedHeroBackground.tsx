'use client';

import { motion } from 'framer-motion';

export default function AnimatedHeroBackground() {
  // Fashion/streetwear themed placeholder images
  const heroImages = [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=600&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1556821552-5f3ee9b4d4f8?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=600&fit=crop',
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  const imageVariants = {
    hidden: { scale: 1.1, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 0.4,
      transition: {
        duration: 0.8,
        delay: i * 0.15,
      },
    }),
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {/* Base dark gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-slate-950/50 to-black" />

      {/* Animated background images container */}
      <motion.div
        className="absolute inset-0"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Top-left floating image card */}
        <motion.div
          className="absolute -top-32 -left-32 h-96 w-96 rounded-3xl overflow-hidden"
          custom={0}
          variants={imageVariants}
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
            scale: [1, 1.05, 1],
            rotate: [0, 2, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <img
            src={heroImages[0]}
            alt="Fashion"
            className="h-full w-full object-cover blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/40 to-transparent" />
        </motion.div>

        {/* Top-right floating image card */}
        <motion.div
          className="absolute -top-16 -right-48 h-80 w-80 rounded-3xl overflow-hidden"
          custom={1}
          variants={imageVariants}
          animate={{
            y: [0, 40, 0],
            x: [0, -30, 0],
            scale: [1, 1.08, 1],
            rotate: [0, -1, 0],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        >
          <img
            src={heroImages[1]}
            alt="Streetwear"
            className="h-full w-full object-cover blur-md"
          />
          <div className="absolute inset-0 bg-gradient-to-bl from-black/50 to-transparent" />
        </motion.div>

        {/* Bottom-left floating image card */}
        <motion.div
          className="absolute -bottom-40 -left-48 h-96 w-96 rounded-3xl overflow-hidden"
          custom={2}
          variants={imageVariants}
          animate={{
            y: [0, 50, 0],
            x: [0, 25, 0],
            scale: [1, 1.06, 1],
            rotate: [0, -2, 0],
          }}
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
        >
          <img
            src={heroImages[2]}
            alt="Luxury"
            className="h-full w-full object-cover blur-lg"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/50 via-transparent to-black/30" />
        </motion.div>

        {/* Bottom-right floating image card */}
        <motion.div
          className="absolute -bottom-32 -right-32 h-80 w-80 rounded-3xl overflow-hidden"
          custom={3}
          variants={imageVariants}
          animate={{
            y: [0, -40, 0],
            x: [0, -25, 0],
            scale: [1, 1.07, 1],
            rotate: [0, 1, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.5,
          }}
        >
          <img
            src={heroImages[3]}
            alt="Premium"
            className="h-full w-full object-cover blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-tl from-black/40 to-transparent" />
        </motion.div>
      </motion.div>

      {/* Cinematic light streaks */}
      <motion.div
        className="absolute top-0 left-1/4 h-96 w-1/3 bg-gradient-to-b from-white/5 via-transparent to-transparent blur-3xl"
        animate={{
          opacity: [0.2, 0.5, 0.2],
          y: [0, -100, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute top-1/3 right-0 h-80 w-1/2 bg-gradient-to-l from-white/3 via-transparent to-transparent blur-3xl"
        animate={{
          opacity: [0.1, 0.4, 0.1],
          x: [0, 50, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1,
        }}
      />

      {/* Premium gradient vignette overlay */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/40 to-black" />

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/60" />

      {/* Subtle animated glow effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent"
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}
