'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export default function AnimatedHeroBackground(): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const imageY = shouldReduceMotion ? 0 : y;
  const primaryImageUrl = 'https://res.cloudinary.com/de9gbymdf/image/upload/q_auto/f_auto/v1780820256/ef84c185-875c-4ba0-a61d-0248b2b52be4_xwkkrt.jpg';

  return (
    <motion.div
      ref={containerRef}
      className="relative w-full flex items-center justify-center bg-black overflow-hidden"
      whileHover={shouldReduceMotion ? undefined : 'hover'}
    >
      <motion.img
        src={primaryImageUrl}
        alt="Hero model"
        className="w-full h-auto object-contain max-w-full"
        style={{
          filter: 'brightness(1.05) contrast(1.08) saturate(1.04)',
          maxHeight: '100%',
          y: imageY,
        }}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        draggable={false}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        variants={{
          rest: { opacity: shouldReduceMotion ? 0.14 : 0, x: 0, y: 0 },
          hover: { opacity: 0.22, x: 8, y: -6 },
        }}
        initial={shouldReduceMotion ? { opacity: 0.14, x: 0, y: 0 } : { opacity: 0, x: 0, y: 0 }}
        animate={shouldReduceMotion ? { opacity: 0.14, x: 0, y: 0 } : { opacity: 0.14, x: 0, y: 0 }}
        transition={{
          duration: 1.8,
          ease: [0.25, 0.1, 0.25, 1],
          delay: shouldReduceMotion ? 0 : 0.25,
        }}
        style={{
          backgroundImage:
            'radial-gradient(circle at 10% 16%, rgba(255, 225, 180, 0.22), transparent 24%), radial-gradient(circle at 90% 14%, rgba(255, 195, 130, 0.14), transparent 20%)',
          backgroundRepeat: 'no-repeat',
        }}
      />
      <div className="absolute inset-0 pointer-events-none bg-black/10" aria-hidden="true" />
    </motion.div>
  );
}

