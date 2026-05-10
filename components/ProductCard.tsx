import { motion } from 'framer-motion';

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

export default function ProductCard({ product }: { product: Product }) {
  const whatsappLink = `https://api.whatsapp.com/send?phone=917559421641&text=${encodeURIComponent(
    `${product.whatsappMessage} Product: ${product.name}. Size: ${product.sizes[1]}.`
  )}`;

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://res.cloudinary.com/de9gbymdf/image/upload/v1778400310/WhatsApp_Image_2026-05-10_at_12.59.40_PM_zaphqz.jpg';
  };

  return (
    <motion.article
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 170, damping: 16 }}
      className="group overflow-hidden rounded-[32px] border border-white/10 bg-[#111111]/90 shadow-glow"
    >
      <div className="relative overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          onError={handleImageError}
          className="h-96 w-full object-cover transition duration-700 group-hover:scale-105"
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
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-white px-4 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-black transition hover:bg-white/90"
          >
            Order
          </a>
        </div>
      </div>
    </motion.article>
  );
}
