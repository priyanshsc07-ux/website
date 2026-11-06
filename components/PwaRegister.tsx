'use client';

import { useEffect } from 'react';

/**
 * PwaRegister Component
 *
 * Responsibilities:
 * - Runs strictly in the browser environment.
 * - In development: Safely unregisters any service workers so Next.js HMR is never blocked.
 * - In production: Registers /sw.js with scope '/' without blocking page load.
 * - Handles errors gracefully without breaking the user experience.
 */
export default function PwaRegister() {
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('serviceWorker' in navigator) ||
      !window.location.protocol.startsWith('http')
    ) {
      return;
    }

    // In development mode, unregister existing service workers to avoid HMR caching conflicts
    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          for (const reg of registrations) {
            reg.unregister().catch(() => {});
          }
        })
        .catch(() => {});
      return;
    }

    // In production, register the service worker after the page has finished loading
    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });

        // Listen for new service worker updates in background
        registration.onupdatefound = () => {
          const installing = registration.installing;
          if (installing) {
            installing.onstatechange = () => {
              if (
                installing.state === 'installed' &&
                navigator.serviceWorker.controller
              ) {
                console.log('[PWA] DRAVON WEAR updated in background.');
              }
            };
          }
        };
      } catch (error) {
        console.warn('[PWA] Service worker registration error:', error);
      }
    };

    if (document.readyState === 'complete') {
      registerServiceWorker();
    } else {
      window.addEventListener('load', registerServiceWorker, { once: true });
      return () => {
        window.removeEventListener('load', registerServiceWorker);
      };
    }
  }, []);

  return null;
}
