'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import productsData from '../../../data/products.json';

type ProductRow = (typeof productsData)[number];

function getProductImages(map: Record<string, string[]>, targetId: string | number): string[] {
  const normalizedTarget = String(targetId).trim();
  const matchedKey = Object.keys(map).find((key) => String(key).trim() === normalizedTarget);
  const raw = matchedKey ? map[matchedKey] : undefined;
  return Array.isArray(raw) ? raw.filter((u): u is string => typeof u === 'string') : [];
}

export default function AdminGalleryPage() {
  const [secret, setSecret] = useState('');
  const [productId, setProductId] = useState<string>(String(productsData[0]?.id ?? 1));
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [galleryMap, setGalleryMap] = useState<Record<string, string[]>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const products = useMemo(() => {
    const seen = new Set<string>();
    return productsData.filter((p) => {
      const key = String(p.id).trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, []);

  const loadGallery = useCallback(async (showError = false) => {
    try {
      const r = await fetch(`/api/product-gallery?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });
      const data = (await r.json().catch(() => null)) as Record<string, string[]> | { error?: string } | null;
      if (!r.ok) {
        const message =
          data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
            ? data.error
            : `Failed to load gallery (HTTP ${r.status})`;
        setStatus(message);
        if (showError) window.alert(message);
        return null;
      }
      const nextMap =
        data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, string[]>) : {};
      setGalleryMap(nextMap);
      return nextMap;
    } catch {
      const message = 'Network error while loading gallery data.';
      setStatus(message);
      if (showError) window.alert(message);
      return null;
    }
  }, []);

  useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  useEffect(() => {
    const lines = getProductImages(galleryMap, productId);
    setImageUrls(lines);
  }, [productId, galleryMap]);

  const persistGallery = async (images: string[], successMessage: (count: number) => string) => {
    setStatus(null);
    const normalizedId = String(productId).trim();

    setLoading(true);
    try {
      const reqHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      };
      if (secret.trim()) {
        reqHeaders['x-admin-secret'] = secret.trim();
      }

      const res = await fetch('/api/admin/product-gallery', {
        method: 'POST',
        cache: 'no-store',
        headers: reqHeaders,
        body: JSON.stringify({ productId: normalizedId, images }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = typeof data.error === 'string' ? data.error : `Save failed (HTTP ${res.status})`;
        setStatus(message);
        window.alert(message);
        return false;
      }

      const confirmedImages = Array.isArray(data.images)
        ? data.images.filter((u: unknown): u is string => typeof u === 'string')
        : images;

      setGalleryMap((current) => {
        const updated: Record<string, string[]> = {};
        for (const key of Object.keys(current)) {
          if (String(key).trim() !== normalizedId) {
            updated[key] = current[key];
          }
        }
        updated[normalizedId] = confirmedImages;
        return updated;
      });
      setImageUrls(confirmedImages);
      setStatus(successMessage(typeof data.count === 'number' ? data.count : confirmedImages.length));
      await loadGallery();
      return true;
    } catch {
      const message = 'Network error: could not save changes to Supabase.';
      setStatus(message);
      window.alert(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    const images = imageUrls.map((url) => url.trim()).filter(Boolean);
    await persistGallery(images, (count) => `Saved ${count} image URL(s) for product #${productId}.`);
  };

  const removeImage = async (index: number) => {
    const targetUrl = String(imageUrls[index] ?? '').trim();
    const savedImages = getProductImages(galleryMap, productId);
    const isSaved = targetUrl !== '' && savedImages.some((item) => String(item).trim() === targetUrl);

    const nextUrls = imageUrls.filter((_, i) => String(i) !== String(index));
    if (!isSaved) {
      setImageUrls(nextUrls);
      return;
    }

    const imagesToSave = nextUrls.map((url) => url.trim()).filter(Boolean);
    await persistGallery(
      imagesToSave,
      (count) => `Deleted image URL. ${count} image URL(s) remaining for product #${productId}.`
    );
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 px-6 py-16">
      <div className="mx-auto max-w-2xl space-y-10">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">DRAVON WEAR · Admin</p>
          <h1 className="text-3xl font-semibold text-white">Product gallery URLs</h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Add or replace additional product images (one HTTPS URL per line). The main catalog image stays on the
            storefront; these URLs extend the gallery on the public product page. Customers never see this screen.
          </p>
        </div>

        <div className="space-y-4 rounded-3xl border border-white/10 bg-[#0f0f0f] p-8 shadow-[0_0_40px_rgba(0,0,0,0.45)]">
          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Admin secret</span>
            <input
              type="password"
              autoComplete="off"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Same value as ADMIN_SECRET in .env.local"
              className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Product</span>
            <select
              value={productId}
              onChange={(e) => setProductId(String(e.target.value))}
              className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
            >
              {products.map((p: ProductRow) => (
                <option key={String(p.id)} value={String(p.id)}>
                  #{p.id} — {p.name}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Additional image URLs
              </p>
              <p className="mt-1 text-xs text-zinc-500">Enter one HTTPS image URL per field.</p>
            </div>
            <div className="space-y-3">
              {imageUrls.map((url, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="url"
                    value={url}
                    onChange={(e) =>
                      setImageUrls((current) => current.map((item, i) => (i === index ? e.target.value : item)))
                    }
                    placeholder="https://…"
                    className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                  <button
                    type="button"
                    onClick={() => void removeImage(index)}
                    disabled={loading}
                    className="inline-flex h-12 items-center rounded-2xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setImageUrls((current) => [...current, ''])}
              className="inline-flex items-center rounded-full bg-white/10 px-5 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white/15"
            >
              Add image URL
            </button>
          </div>

          <button
            type="button"
            onClick={() => void save()}
            disabled={loading}
            className="w-full rounded-full bg-white py-3 text-sm font-semibold uppercase tracking-[0.16em] text-black transition hover:bg-white/90 disabled:opacity-50"
          >
            {loading ? 'Saving…' : 'Save gallery'}
          </button>

          {status && <p className="text-sm text-zinc-300">{status}</p>}
        </div>

        <Link href="/" className="inline-flex text-sm text-zinc-400 underline-offset-4 hover:text-white hover:underline">
          ← Back to storefront
        </Link>
      </div>
    </div>
  );
}
