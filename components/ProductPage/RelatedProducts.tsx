'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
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
  additionalImages?: string[];
};

interface RelatedProductsProps {
  products: Product[];
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold text-white">Related Products</h2>
        <p className="text-accent">You might also like these items</p>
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
                <div className="relative overflow-hidden h-64">
                  <img
                    src={getOptimizedImageUrl(product.image, 700)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = 'https://res.cloudinary.com/de9gbymdf/image/upload/v1778400310/WhatsApp_Image_2026-05-10_at_12.59.40_PM_zaphqz.jpg';
                    }}
                  />
                  {/* Discount Badge */}
                  <div className="absolute top-4 right-4 bg-white text-black px-3 py-1 rounded-full text-xs font-bold">
                    {discount}% OFF
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 space-y-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-accent">{product.category}</p>
                  <h3 className="font-semibold text-white line-clamp-2">{product.name}</h3>

                  {/* Price */}
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-white">₹{product.discountPrice.toLocaleString()}</p>
                    <p className="text-xs text-accent line-through">₹{product.originalPrice.toLocaleString()}</p>
                  </div>

                  {/* Sizes */}
                  <p className="text-xs text-accent">Available in: {product.sizes.join(', ')}</p>

                  {/* Button */}
                  <span className="flex w-full items-center justify-center rounded-lg bg-white py-2 text-sm font-semibold uppercase tracking-[0.12em] text-black transition group-hover:bg-white/90">
                    View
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
