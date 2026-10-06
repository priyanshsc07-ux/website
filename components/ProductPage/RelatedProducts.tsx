'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export type ColorVariant = {
  name: string;
  image: string;
};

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
  colorVariants?: ColorVariant[];
  additionalImages?: string[];
};

interface RelatedProductsProps {
  products: Product[];
}

const FALLBACK = '/images/products/carpenters-oversized-tee-black.jpg';

export default function RelatedProducts({ products }: RelatedProductsProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold text-white">Related Products</h2>
        <p className="text-accent">You might also like these items from DRAVON WEAR</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product, index) => {
          const discount = Math.round(
            ((product.originalPrice - product.discountPrice) / product.originalPrice) * 100
          );

          return (
            <Link href={`/products/${product.id}`} key={product.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#111111]/90 hover:bg-[#1a1a1a] transition"
              >
                {/* Image */}
                <div className="relative overflow-hidden h-72 bg-[#0a0a0a]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition duration-500"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK;
                    }}
                  />
                  {/* Discount Badge */}
                  <div className="absolute top-4 right-4 bg-white text-black px-3 py-1 rounded-full text-xs font-bold">
                    {discount}% OFF
                  </div>

                  {product.colorVariants && product.colorVariants.length > 0 && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-md px-2.5 py-1 text-xs text-zinc-200 border border-white/10">
                      <span>{product.colorVariants.length} Colors</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4 space-y-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-accent">{product.category}</p>
                  <h3 className="font-semibold text-white line-clamp-1">{product.name}</h3>

                  {/* Price */}
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-white">₹{product.discountPrice.toLocaleString()}</p>
                    <p className="text-xs text-accent line-through">₹{product.originalPrice.toLocaleString()}</p>
                  </div>

                  {/* Sizes */}
                  <p className="text-xs text-accent">Sizes: {product.sizes.join(', ')}</p>

                  {/* Button */}
                  <span className="flex w-full items-center justify-center rounded-lg bg-white py-2 text-sm font-semibold uppercase tracking-[0.12em] text-black transition group-hover:bg-white/90">
                    View Product
                  </span>
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
