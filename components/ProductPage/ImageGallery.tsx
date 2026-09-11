'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { getOptimizedImageUrl } from '@/lib/cloudinary';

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
  /** Optional static extras from catalog JSON (same shape as admin-managed URLs). */
  additionalImages?: string[];
};

interface ImageGalleryProps {
  product: Product;
}

const FALLBACK =
  'https://res.cloudinary.com/de9gbymdf/image/upload/v1778400310/WhatsApp_Image_2026-05-10_at_12.59.40_PM_zaphqz.jpg';

function mergeGallery(main: string, jsonExtras: string[] | undefined, apiExtras: string[]): string[] {
  const trimmedMain = main.trim();
  const fromJson = (jsonExtras ?? []).map((u) => u.trim()).filter(Boolean);
  const fromApi = apiExtras.map((u) => u.trim()).filter(Boolean);
  const ordered = [trimmedMain, ...fromJson, ...fromApi];
  return Array.from(new Set(ordered));
}

export default function ImageGallery({ product }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [apiExtras, setApiExtras] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/product-gallery')
      .then((r) => r.json())
      .then((data: Record<string, string[]>) => {
        if (cancelled) return;
        const raw = data[String(product.id)];
        setApiExtras(Array.isArray(raw) ? raw : []);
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
    setSelectedImage(0);
  }, [product.id]);

  useEffect(() => {
    setSelectedImage((i) => Math.min(i, Math.max(0, galleryImages.length - 1)));
  }, [galleryImages.length]);

  const safeIndex = Math.min(selectedImage, Math.max(0, galleryImages.length - 1));
  const current = galleryImages[safeIndex] ?? product.image.trim();

  return (
    <div className="space-y-5">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#0a0a0a] shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
      >
        <img
          src={getOptimizedImageUrl(current, 1200)}
          alt={product.name}
          className="h-full w-full object-contain"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = FALLBACK;
          }}
        />
        {galleryImages.length > 1 && (
          <div className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md">
            {safeIndex + 1} / {galleryImages.length}
          </div>
        )}
      </motion.div>

      {galleryImages.length > 1 && (
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-zinc-500">Gallery</p>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-4">
            {galleryImages.map((image, index) => (
              <motion.button
                key={`${image}-${index}`}
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedImage(index)}
                className={`relative aspect-[4/5] overflow-hidden rounded-2xl border-2 transition ${
                  safeIndex === index ? 'border-white shadow-[0_0_0_1px_rgba(255,255,255,0.2)]' : 'border-white/15 hover:border-white/35'
                }`}
              >
                <img
                  src={getOptimizedImageUrl(image, 320)}
                  alt={`${product.name} — view ${index + 1}`}
                  className="h-full w-full object-contain bg-[#f8f8f8]"
                  loading="lazy"
                  decoding="async"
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
