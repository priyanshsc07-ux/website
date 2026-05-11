'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import productsData from '../../../data/products.json';

type ProductRow = (typeof productsData)[number];

export default function AdminGalleryPage() {
  const [secret, setSecret] = useState('');
  const [productId, setProductId] = useState<number>(productsData[0]?.id ?? 1);
  const [imageUrls, setImageUrls] = useState<string[]>(['']);
  const [galleryMap, setGalleryMap] = useState<Record<string, string[]>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const products = useMemo(() => {
    const seen = new Set<number>();
    return productsData.filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  }, []);

  const loadGallery = () => {
    fetch('/api/product-gallery')
      .then((r) => r.json())
      .then((data: Record<string, string[]>) => setGalleryMap(data && typeof data === 'object' ? data : {}))
      .catch(() => setGalleryMap({}));
  };

  useEffect(() => {
    loadGallery();
  }, []);

  useEffect(() => {
    const lines = galleryMap[String(productId)] ?? [];
    setImageUrls(lines.length > 0 ? lines : ['']);
  }, [productId, galleryMap]);

  const save = async () => {
    setStatus(null);
    const images = imageUrls.map((url) => url.trim()).filter(Boolean);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/product-gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': secret,
        },
        body: JSON.stringify({ productId, images }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(typeof data.error === 'string' ? data.error : 'Save failed');
        return;
      }
      setStatus(`Saved ${data.count} image URL(s) for product #${productId}.`);
      loadGallery();
    } catch {
      setStatus('Network error');
    } finally {
      setLoading(false);
    }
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
              onChange={(e) => setProductId(Number(e.target.value))}
              className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-white/30"
            >
              {products.map((p: ProductRow) => (
                <option key={p.id} value={p.id}>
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
                    onClick={() =>
                      setImageUrls((current) => current.filter((_, i) => i !== index))
                    }
                    disabled={imageUrls.length === 1}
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
            onClick={save}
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
