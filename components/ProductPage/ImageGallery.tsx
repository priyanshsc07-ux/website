'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

type Product = {
  id: number;
  name: string;
  category: string;
  originalPrice: number;
  discountPrice: number;
  sizes: string[];
  description: string;
  image: string;
  whatsappMessage: string;
  additionalImages?: string[];
};

interface ImageGalleryProps {
  product: Product;
  selectedImageUrl?: string;
}

const FALLBACK = '/images/products/carpenters-oversized-tee-black.jpg';

function mergeGallery(main: string, jsonExtras: string[] | undefined, apiExtras: string[]): string[] {
  const trimmedMain = (main || '').trim();
  const fromJson = (jsonExtras ?? []).map((u) => (u || '').trim()).filter(Boolean);
  const fromApi = apiExtras.map((u) => (u || '').trim()).filter(Boolean);
  const ordered = [trimmedMain, ...fromJson, ...fromApi].filter(Boolean);
  return Array.from(new Set(ordered));
}

export default function ImageGallery({ product, selectedImageUrl }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [apiExtras, setApiExtras] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/product-gallery?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as unknown;
      })
      .then((data) => {
        if (cancelled) return;
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          setApiExtras([]);
          return;
        }
        const map = data as Record<string, unknown>;
        const targetId = String(product.id).trim();
        const matchedKey = Object.keys(map).find((k) => String(k).trim() === targetId);
        const raw = matchedKey ? map[matchedKey] : undefined;
        setApiExtras(Array.isArray(raw) ? raw.filter((u): u is string => typeof u === 'string') : []);
      })
      .catch(() => {
        if (!cancelled) setApiExtras([]);
      });
    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const galleryImages = useMemo(
    () => mergeGallery(product.image, product.additionalImages, apiExtras),
    [product.image, product.additionalImages, apiExtras]
  );

  useEffect(() => {
    if (selectedImageUrl) {
      const idx = galleryImages.findIndex((img) => img === selectedImageUrl);
      if (idx !== -1) {
        setSelectedImage(idx);
      }
    }
  }, [selectedImageUrl, galleryImages]);

  const safeIndex = Math.min(selectedImage, Math.max(0, galleryImages.length - 1));
  const current = selectedImageUrl || galleryImages[safeIndex] || product.image?.trim() || FALLBACK;

  return (
    <div className="space-y-5">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#0a0a0a] shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
      >
        <img
          src={current}
          alt={product.name}
          className="h-full w-full object-contain"
          onError={(e) => {
            e.currentTarget.src = FALLBACK;
          }}
        />
        {galleryImages.length > 1 && (
          <div className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md border border-white/10">
            {safeIndex + 1} / {galleryImages.length}
          </div>
        )}
      </motion.div>

      {galleryImages.length > 1 && (
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-zinc-500">All Views & Colors</p>
          <div className="grid grid-cols-5 gap-3">
            {galleryImages.map((image, index) => (
              <motion.button
                key={`${image}-${index}`}
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedImage(index)}
                className={`relative aspect-[4/5] overflow-hidden rounded-2xl border-2 transition bg-[#0a0a0a] ${
                  safeIndex === index ? 'border-white shadow-[0_0_12px_rgba(255,255,255,0.25)]' : 'border-white/15 hover:border-white/35 opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={image}
                  alt={`${product.name} — view ${index + 1}`}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK;
                  }}
                />
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
