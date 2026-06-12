'use client';

import { useEffect, useState } from 'react';

const SESSION_KEY = 'dravonWearSplashShown';
const SHOW_DURATION = 1600;
const FADE_DURATION = 500;

export default function SplashScreen() {
  const [showSplash, setShowSplash] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    console.log('[Splash] mounted');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduceMotion(prefersReducedMotion);

    if (window.sessionStorage.getItem(SESSION_KEY)) {
      console.log('[Splash] session storage found, skipping splash');
      return;
    }

    console.log('[Splash] showing splash');
    window.sessionStorage.setItem(SESSION_KEY, '1');
    setShowSplash(true);

    const fadeTimer = window.setTimeout(() => {
      console.log('[Splash] fade started');
      setIsFading(true);
    }, prefersReducedMotion ? 200 : SHOW_DURATION);

    const removeTimer = window.setTimeout(() => {
      console.log('[Splash] splash removed');
      setShowSplash(false);
    }, prefersReducedMotion ? 300 : SHOW_DURATION + FADE_DURATION);

    return () => {
      console.log('[Splash] cleanup');
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!showSplash) {
    return null;
  }

  return (
    <div className={`splash-overlay ${isFading ? 'fade-out' : 'visible'}`} aria-hidden="true">
      <div className="splash-center" aria-hidden="true">
        <span className="splash-text">DRAVON WEAR</span>
      </div>
      <style jsx>{`
        .splash-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: #000;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity ${FADE_DURATION}ms ease-out, visibility ${FADE_DURATION}ms ease-out;
        }

        .splash-overlay.visible {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }

        .splash-overlay.fade-out {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }

        .splash-center {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 1rem;
          overflow: hidden;
        }

        .splash-center::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(255, 255, 255, 0.08), transparent 46%);
          opacity: 1;
          pointer-events: none;
          animation: ${reduceMotion ? 'none' : 'glowPulse 2s ease-in-out forwards'};
        }

        .splash-text {
          position: relative;
          z-index: 1;
          color: #fff;
          font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          font-size: clamp(3.5rem, 8vw, 7rem);
          line-height: 1;
          font-weight: 800;
          letter-spacing: 0.26em;
          text-transform: uppercase;
          text-align: center;
          opacity: 0;
          transform: scale(0.88);
          animation: ${reduceMotion ? 'none' : 'textReveal 2s ease forwards'};
          text-shadow: 0 0 28px rgba(255, 255, 255, 0.14), 0 0 58px rgba(255, 255, 255, 0.08);
        }

        .splash-overlay.fade-out .splash-text {
          animation: ${reduceMotion ? 'none' : 'textFade 0.45s ease-out forwards'};
        }

        @keyframes textReveal {
          0% {
            opacity: 0;
            transform: scale(0.88);
            letter-spacing: 0.32em;
            text-shadow: 0 0 0 rgba(255, 255, 255, 0);
          }
          30% {
            opacity: 1;
            transform: scale(0.95);
            letter-spacing: 0.22em;
            text-shadow: 0 0 18px rgba(255, 255, 255, 0.12);
          }
          70% {
            transform: scale(0.99);
            letter-spacing: 0.16em;
            text-shadow: 0 0 34px rgba(255, 255, 255, 0.18);
          }
          100% {
            transform: scale(1);
            letter-spacing: 0.12em;
            text-shadow: 0 0 28px rgba(255, 255, 255, 0.14), 0 0 58px rgba(255, 255, 255, 0.08);
          }
        }

        @keyframes textFade {
          from {
            opacity: 1;
            transform: scale(1);
          }
          to {
            opacity: 0;
            transform: scale(0.98);
          }
        }

        @keyframes glowPulse {
          0% {
            opacity: 0.18;
          }
          50% {
            opacity: 0.38;
          }
          100% {
            opacity: 0.18;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .splash-overlay,
          .splash-center,
          .splash-text {
            animation: none !important;
            transition: none !important;
          }

          .splash-overlay {
            opacity: 1;
            visibility: visible;
          }

          .splash-text {
            opacity: 1;
            transform: none;
            letter-spacing: 0.12em;
            text-shadow: none;
          }

          .splash-center::before {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
