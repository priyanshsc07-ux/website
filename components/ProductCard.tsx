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
  const [isHovered, setIsHovered] = useState(false);

  // Second image for hover preview
  const secondImage = allImages.length > 1 ? allImages[1] : allImages[0];
  const displayedImage = isHovered && selectedImage === product.image ? secondImage : selectedImage;

  // Visual tag
  const visualTag = product.id === 1 ? 'BESTSELLER' : 'NEW DROP';

  return (
    <article
      className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] transition-all duration-300 hover:border-[#9bb8ff]/50 hover:shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Visual Badge (NEW or BESTSELLER) */}
      <div className="absolute top-4 left-4 z-20">
        <span
          className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-extrabold tracking-[0.14em] uppercase ${
            visualTag === 'BESTSELLER'
              ? 'bg-[#9bb8ff] text-[#0c0d10]'
              : 'bg-[#f2f1ed] text-[#0c0d10]'
          }`}
        >
          {visualTag}
        </span>
      </div>

      {/* Main Image Link */}
      <Link href={`/products/${product.id}`} className="block relative overflow-hidden aspect-[4/5] bg-[#0c0d10]">
        <img
          src={displayedImage}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK;
          }}
          className="h-full w-full object-contain p-4 transition-all duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#12141a] via-[#12141a]/40 to-transparent pointer-events-none" />
      </Link>

      {/* Card Content */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Category & Sizes */}
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-[#8b93a1]">
            <span>{product.category}</span>
            <span className="text-[#9bb8ff]">{product.sizes.join(' · ')}</span>
          </div>

          {/* Product Title */}
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="font-display font-extrabold text-2xl tracking-[0.02em] text-[#f2f1ed] group-hover:text-[#9bb8ff] transition-colors leading-tight">
              {product.name}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-[14px] leading-relaxed text-[#c9ccd3] line-clamp-2">
            {product.description}
          </p>

          {/* Color & View Thumbnails inside Card */}
          {allImages.length > 1 && (
            <div className="pt-2 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#8b93a1]">
                <span>Views & Colors</span>
                <span>{allImages.length} available</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
                {allImages.map((imgUrl, idx) => {
                  const isSelected = selectedImage === imgUrl;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      aria-label={`View ${product.name} variant ${idx + 1}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedImage(imgUrl);
                      }}
                      className={`relative h-11 w-11 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                        isSelected
                          ? 'border-[#9bb8ff] scale-105 shadow-[0_0_10px_rgba(155,184,255,0.4)]'
                          : 'border-white/15 opacity-60 hover:opacity-100 hover:border-white/40'
                      } bg-[#0c0d10]`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="h-full w-full object-contain p-0.5"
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

        {/* Price & Action Row */}
        <div className="flex items-end justify-between pt-4 border-t border-[rgba(242,241,237,0.08)]">
          <div>
            <span className="font-display font-black text-3xl sm:text-4xl tracking-tight text-[#f2f1ed]">
              ₹{product.discountPrice}
            </span>
          </div>

          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center justify-center rounded-full bg-[#f2f1ed] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0c0d10] transition-all hover:bg-[#9bb8ff] hover:text-[#0c0d10]"
          >
            Shop
          </Link>
        </div>
      </div>
    </article>
  );
}
