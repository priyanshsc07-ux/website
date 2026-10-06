'use client';

import { motion } from 'framer-motion';

interface SizeSelectorProps {
  sizes: string[];
  selectedSize: string;
  onSizeChange: (size: string) => void;
}

export default function SizeSelector({ sizes, selectedSize, onSizeChange }: SizeSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-base font-semibold uppercase tracking-[0.16em] text-white">Size</label>
        <p className="text-sm text-accent">Size Guide</p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {sizes.map((size) => (
          <motion.button
            key={size}
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSizeChange(size)}
            className={`min-w-[64px] py-3 px-4 rounded-xl border-2 font-semibold text-sm uppercase tracking-[0.12em] transition ${
              selectedSize === size
                ? 'bg-white text-black border-white shadow-lg'
                : 'border-white/20 text-white hover:border-white/40 bg-white/5'
            }`}
          >
            {size}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
