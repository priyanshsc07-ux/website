'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export type Product = {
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

const FALLBACK = '/images/products/carpenters-oversized-tee-black.jpg';

export default function ProductCard({ product }: { product: Product }) {
  const allImages = [product.image, ...(product.additionalImages || [])].filter(Boolean);
  const [selectedImage, setSelectedImage] = useState<string>(product.image);

  return (
    <Link href={`/products/${product.id}`}>
      <motion.article
        whileHover={{ y: -8 }}
        transition={{ type: 'spring', stiffness: 170, damping: 16 }}
        className="group cursor-pointer overflow-hidden rounded-[32px] border border-white/10 bg-[#111111]/90 shadow-glow flex flex-col justify-between"
      >
        <div className="relative overflow-hidden h-[460px] bg-[#0a0a0a]">
          <img
            src={selectedImage}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK;
            }}
            className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
        </div>

        <div className="space-y-4 p-6 flex-1 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.27em] text-accent">
              <span>{product.category}</span>
              <span>{product.sizes.join(' | ')}</span>
            </div>

            <h3 className="text-xl font-semibold text-white group-hover:text-zinc-100 transition">
              {product.name}
            </h3>

            <p className="text-sm leading-6 text-accent line-clamp-2">{product.description}</p>

            {/* Thumbnail Gallery Preview inside Card */}
            {allImages.length > 1 && (
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-zinc-400">
                  <span>Views & Colors:</span>
                  <span className="text-zinc-500">{allImages.length} views</span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {allImages.map((imgUrl, idx) => {
                    const isSelected = selectedImage === imgUrl;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedImage(imgUrl);
                        }}
                        className={`relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                          isSelected
                            ? 'border-white ring-2 ring-white/30 scale-105'
                            : 'border-white/20 opacity-70 hover:opacity-100 hover:border-white/50'
                        } bg-[#0a0a0a]`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.name} view ${idx + 1}`}
                          className="h-full w-full object-contain"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK;
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/5">
            <div className="space-y-0.5">
              <p className="text-xs text-accent line-through">₹{product.originalPrice}</p>
              <p className="text-2xl font-bold text-white">₹{product.discountPrice}</p>
            </div>
            <span className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-black transition group-hover:bg-white/90">
              View
            </span>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
