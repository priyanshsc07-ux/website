'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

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
};

interface ProductDetailsProps {
  product: Product;
}

const tabs = [
  { id: 'description' as const, label: 'Description' },
  { id: 'specifications' as const, label: 'Specifications' },
];

export default function ProductDetails({ product }: ProductDetailsProps) {
  const [active, setActive] = useState<(typeof tabs)[number]['id']>('description');

  const specifications = [
    { label: 'Material', value: 'Premium cotton blend' },
    { label: 'Fit', value: 'Oversized' },
    { label: 'Neckline', value: 'Crew neck' },
    { label: 'Sleeves', value: 'Short sleeves' },
    { label: 'Care', value: 'Machine wash cold with like colors' },
    { label: 'Finish', value: 'Garment-softened hand feel' },
  ];

  return (
    <div className="space-y-10 border-t border-white/10 pt-16">
      <div className="flex flex-wrap gap-8 border-b border-white/10 pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`relative px-1 pb-4 text-sm font-semibold uppercase tracking-[0.18em] transition ${
              active === tab.id ? 'text-white' : 'text-accent hover:text-white'
            }`}
          >
            {tab.label}
            {active === tab.id && (
              <motion.span
                layoutId="product-detail-tab"
                className="absolute inset-x-0 bottom-0 h-0.5 bg-white"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {active === 'description' && (
          <motion.div
            key="description"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold tracking-tight text-white">About this piece</h3>
              <p className="max-w-3xl text-base leading-relaxed text-zinc-400">{product.description}</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">Craft</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-200">
                  Built for drape and structure—premium hand feel with a clean, elevated silhouette.
                </p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">Styling</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-200">
                  Layer with minimal outerwear or wear solo; designed for everyday rotation and statement moments.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {active === 'specifications' && (
          <motion.div
            key="specifications"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-semibold tracking-tight text-white">Specifications</h3>
            <div className="divide-y divide-white/10 rounded-[24px] border border-white/10 bg-white/[0.02]">
              {specifications.map((spec) => (
                <div key={spec.label} className="flex flex-col gap-1 px-6 py-5 sm:flex-row sm:items-baseline sm:gap-10">
                  <p className="w-40 shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                    {spec.label}
                  </p>
                  <p className="text-sm leading-relaxed text-zinc-200">{spec.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
