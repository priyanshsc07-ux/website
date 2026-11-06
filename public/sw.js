/**
 * DRAVON WEAR — Secure Ecommerce Service Worker
 *
 * CRITICAL E-COMMERCE SAFETY SPECIFICATION:
 * - NEVER caches /checkout, payment pages, or payment intents.
 * - NEVER caches customer details or sensitive order information.
 * - NEVER caches /api/* routes (dynamic product updates & orders always fresh).
 * - NEVER caches /admin/* management pages or login.
 * - NEVER caches POST, PUT, PATCH, or DELETE requests.
 * - NEVER intercepts or modifies WhatsApp links.
 * - NEVER intercepts or modifies UPI payment intents.
 * - NEVER interferes with external payment gateways (Razorpay, Stripe, Cashfree, Paytm, etc.).
 * - NEVER caches authenticated responses (Authorization headers / no-store).
 * - All excluded requests bypass the Service Worker completely and go straight to the network.
 * - Navigation uses safe Network-First with /offline.html fallback.
 * - Scoped cache cleanup deletes only 'dravon-wear-pwa-*' caches, protecting unrelated storage.
 */

const CACHE_PREFIX = 'dravon-wear-pwa-';
const CURRENT_CACHE_VERSION = 'v2';
const CURRENT_CACHE_NAME = `${CACHE_PREFIX}${CURRENT_CACHE_VERSION}`;

// Pre-cache ONLY essential static assets for the offline shell.
// Dynamic homepage ('/') and dynamic product routes are explicitly EXCLUDED.
const STATIC_PRECACHE = [
  '/offline.html',
  '/manifest.json',
  '/favicon.ico',
  '/favicon.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-maskable-192x192.png',
  '/icons/icon-maskable-512x512.png',
  '/icons/apple-touch-icon.png',
];

// 1. Install event: pre-cache offline shell only
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CURRENT_CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_PRECACHE))
      .then(() => self.skipWaiting())
      .catch((err) => {
        console.warn('[PWA SW] Install pre-cache warning:', err);
      })
  );
});

// 2. Activate event: scoped cleanup of older dravon-wear-pwa-* caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            // Delete only older versions belonging to this specific service worker
            if (key.startsWith(CACHE_PREFIX) && key !== CURRENT_CACHE_NAME) {
              return caches.delete(key).catch((err) => {
                console.warn('[PWA SW] Failed to delete cache:', key, err);
              });
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
      .catch((err) => {
        console.warn('[PWA SW] Activate cleanup warning:', err);
      })
  );
});

/**
 * Determines whether a request MUST bypass the service worker.
 * Bypassed requests are not intercepted; they go straight to the network.
 */
function shouldBypass(request, url) {
  // Rule 1: Only GET requests are eligible for caching
  if (request.method !== 'GET') {
    return true;
  }

  // Rule 2: Ignore non-http(s) schemes (e.g. data:, upi:, whatsapp:, chrome-extension:)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return true;
  }

  // Rule 3: Never cache API endpoints (dynamic products, orders, auth, admin API)
  if (url.pathname.startsWith('/api/')) {
    return true;
  }

  // Rule 4: Never cache checkout or order flow pages
  if (
    url.pathname.startsWith('/checkout') ||
    url.pathname.startsWith('/payment') ||
    url.pathname.startsWith('/order')
  ) {
    return true;
  }

  // Rule 5: Never cache admin dashboard or admin login routes
  if (url.pathname.startsWith('/admin')) {
    return true;
  }

  // Rule 6: Never intercept or modify WhatsApp communications
  const hostname = url.hostname.toLowerCase();
  if (
    hostname.includes('whatsapp') ||
    hostname.includes('wa.me')
  ) {
    return true;
  }

  // Rule 7: Never intercept external payment gateways or UPI providers
  if (
    hostname.includes('razorpay') ||
    hostname.includes('stripe') ||
    hostname.includes('cashfree') ||
    hostname.includes('paytm') ||
    hostname.includes('phonepe') ||
    hostname.includes('gpay') ||
    hostname.includes('google.com/pay')
  ) {
    return true;
  }

  // Rule 8: Never cache authenticated or personalized responses
  const authHeader = request.headers.get('Authorization');
  const cacheControl = request.headers.get('Cache-Control');
  if (authHeader || (cacheControl && cacheControl.includes('no-store'))) {
    return true;
  }

  return false;
}

// 3. Fetch event
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // If request meets any bypass criteria, do NOT call event.respondWith.
  // The browser will handle the request natively directly to the network.
  if (shouldBypass(req, url)) {
    return;
  }

  // Public Page Navigation: Network-First with Offline Fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            networkResponse.type === 'basic'
          ) {
            const responseClone = networkResponse.clone();
            caches
              .open(CURRENT_CACHE_NAME)
              .then((cache) => cache.put(req, responseClone))
              .catch(() => {});
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedResponse = await caches.match(req);
          if (cachedResponse) {
            return cachedResponse;
          }
          const offlineFallback = await caches.match('/offline.html');
          if (offlineFallback) {
            return offlineFallback;
          }
          return new Response('Network unavailable. You are offline.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        })
    );
    return;
  }

  // Static Assets (Next.js bundles, CSS, JS, fonts, static public images): Stale-While-Revalidate
  const isStaticAsset =
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/_next/static/') ||
      url.pathname.startsWith('/icons/') ||
      url.pathname.startsWith('/images/') ||
      /\.(?:css|js|woff2|woff|ttf|png|jpg|jpeg|svg|webp|ico)$/i.test(url.pathname));

  if (isStaticAsset) {
    event.respondWith(
      caches.match(req).then((cachedResponse) => {
        const fetchPromise = fetch(req)
          .then((networkResponse) => {
            if (
              networkResponse &&
              networkResponse.status === 200 &&
              networkResponse.type === 'basic'
            ) {
              const responseClone = networkResponse.clone();
              caches
                .open(CURRENT_CACHE_NAME)
                .then((cache) => cache.put(req, responseClone))
                .catch(() => {});
            }
            return networkResponse;
          })
          .catch(() => cachedResponse);

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // All other unclassified requests go directly to network without interception.
});
