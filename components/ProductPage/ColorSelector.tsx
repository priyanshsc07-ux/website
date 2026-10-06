'use client';

import { motion } from 'framer-motion';

export type ColorVariant = {
  name: string;
  image: string;
};

interface ColorSelectorProps {
  variants: ColorVariant[];
  selectedColor: string;
  onSelectColor: (variant: ColorVariant) => void;
}

const FALLBACK = '/images/products/carpenters-oversized-tee-black.jpg';

export default function ColorSelector({
  variants,
  selectedColor,
  onSelectColor,
}: ColorSelectorProps) {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold uppercase tracking-[0.16em] text-white">
          Color: <span className="text-accent normal-case font-normal text-white/90">{selectedColor}</span>
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        {variants.map((variant) => {
          const isSelected = selectedColor === variant.name;
          return (
            <motion.button
              key={variant.name}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectColor(variant)}
              className={`flex items-center gap-2.5 rounded-2xl border p-1.5 pr-3.5 transition ${
                isSelected
                  ? 'border-white bg-white/10 text-white ring-1 ring-white/30'
                  : 'border-white/15 bg-white/[0.02] text-zinc-400 hover:border-white/40 hover:text-white'
              }`}
            >
              <div className="h-10 w-10 overflow-hidden rounded-xl bg-[#0a0a0a] border border-white/20">
                <img
                  src={variant.image}
                  alt={variant.name}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK;
                  }}
                />
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                {variant.name}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
