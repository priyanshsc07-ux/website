'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export default function AnimatedHeroBackground(): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [0, -24]);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const videoY = useTransform([imageY, mouseY], (values) => {
    const [scrollOffset, pointerOffset] = values as number[];
    return scrollOffset + pointerOffset;
  });
  const mouseFrame = useRef<number | null>(null);
  const mouseCurrent = useRef({ x: 0, y: 0 });
  const mouseTarget = useRef({ x: 0, y: 0 });
  const supportsFinePointer = useRef(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  useEffect(() => {
    const scheduleVideoLoad = () => setShouldLoadVideo(true);
    const idleCallback = window.requestIdleCallback?.(scheduleVideoLoad, { timeout: 1200 });
    const timeoutId = idleCallback === undefined ? window.setTimeout(scheduleVideoLoad, 300) : undefined;

    return () => {
      if (idleCallback !== undefined) window.cancelIdleCallback(idleCallback);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updatePointerSupport = () => {
      supportsFinePointer.current = mediaQuery.matches;
      if (!mediaQuery.matches) {
        mouseCurrent.current = { x: 0, y: 0 };
        mouseTarget.current = { x: 0, y: 0 };
        mouseX.set(0);
        mouseY.set(0);
      }
    };

    updatePointerSupport();
    mediaQuery.addEventListener('change', updatePointerSupport);

    return () => {
      mediaQuery.removeEventListener('change', updatePointerSupport);
      if (mouseFrame.current !== null) cancelAnimationFrame(mouseFrame.current);
    };
  }, [mouseX, mouseY]);

  const animateMousePosition = () => {
    const smoothing = 0.12;
    const current = mouseCurrent.current;
    const target = mouseTarget.current;

    current.x += (target.x - current.x) * smoothing;
    current.y += (target.y - current.y) * smoothing;
    mouseX.set(current.x);
    mouseY.set(current.y);

    if (Math.abs(target.x - current.x) > 0.01 || Math.abs(target.y - current.y) > 0.01) {
      mouseFrame.current = requestAnimationFrame(animateMousePosition);
    } else {
      mouseCurrent.current = { ...target };
      mouseX.set(target.x);
      mouseY.set(target.y);
      mouseFrame.current = null;
    }
  };

  const scheduleMouseAnimation = () => {
    if (mouseFrame.current === null) {
      mouseFrame.current = requestAnimationFrame(animateMousePosition);
    }
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!supportsFinePointer.current) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    mouseTarget.current = { x: -x * 24, y: -y * 24 };
    scheduleMouseAnimation();
  };

  const handleMouseLeave = () => {
    if (!supportsFinePointer.current) return;

    mouseTarget.current = { x: 0, y: 0 };
    scheduleMouseAnimation();
  };
  const primaryImageUrl = 'https://res.cloudinary.com/de9gbymdf/image/upload/q_auto/f_auto/v1780820256/ef84c185-875c-4ba0-a61d-0248b2b52be4_xwkkrt.jpg';

  return (
    <motion.div
      ref={containerRef}
      className="relative isolate w-full flex items-center justify-center overflow-hidden rounded-[32px] bg-black"
      whileHover={shouldReduceMotion ? undefined : 'hover'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.video
        src={shouldLoadVideo ? '/hero-video.mp4' : undefined}
        poster={primaryImageUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="block h-full w-full max-w-full object-cover object-center"
        style={{
          filter: 'brightness(1.05) contrast(1.08) saturate(1.04)',
          maxHeight: '100%',
          x: mouseX,
          y: videoY,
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
