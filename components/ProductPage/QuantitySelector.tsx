'use client';

import { motion } from 'framer-motion';

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}

export default function QuantitySelector({ quantity, onQuantityChange }: QuantitySelectorProps) {
  const handleDecrement = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < 10) {
      onQuantityChange(quantity + 1);
    }
  };

  return (
    <div className="space-y-4">
      <label className="text-base font-semibold uppercase tracking-[0.16em] text-white">Quantity</label>
      <div className="flex items-center gap-4 w-fit">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleDecrement}
          disabled={quantity === 1}
          className="w-12 h-12 rounded-lg bg-white/10 border border-white/20 text-white font-bold text-lg hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          −
        </motion.button>

        <div className="w-16 h-12 rounded-lg bg-white/5 border border-white/20 flex items-center justify-center">
          <span className="text-xl font-semibold text-white">{quantity}</span>
        </div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleIncrement}
          disabled={quantity === 10}
          className="w-12 h-12 rounded-lg bg-white/10 border border-white/20 text-white font-bold text-lg hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          +
        </motion.button>
      </div>
      <p className="text-xs text-accent">Max 10 items per order</p>
    </div>
  );
}
