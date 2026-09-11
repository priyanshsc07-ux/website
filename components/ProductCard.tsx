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

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.id}`}>
      <motion.article
        whileHover={{ y: -8 }}
        transition={{ type: 'spring', stiffness: 170, damping: 16 }}
        className="group cursor-pointer overflow-hidden rounded-[32px] border border-white/10 bg-[#111111]/90 shadow-glow"
      >
        <div className="relative overflow-hidden h-[500px] bg-black">
          <img
            src={getOptimizedImageUrl(product.image, 900)}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = 'https://res.cloudinary.com/de9gbymdf/image/upload/v1778400310/WhatsApp_Image_2026-05-10_at_12.59.40_PM_zaphqz.jpg';
            }}
            className="h-full w-full object-contain transition duration-700 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        </div>
        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.27em] text-accent">
            <span>{product.category}</span>
            <span>{product.sizes.join(' | ')}</span>
          </div>
          <div className="space-y-3">
            <h3 className="text-2xl font-semibold text-white">{product.name}</h3>
            <p className="text-sm leading-6 text-accent">{product.description}</p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm text-accent line-through">₹{product.originalPrice}</p>
              <p className="text-2xl font-semibold text-white">₹{product.discountPrice}</p>
            </div>
            <span className="inline-flex items-center justify-center rounded-full bg-white px-4 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-black transition group-hover:bg-white/90">
              View
            </span>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
