'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import WhatsAppButton from '../../../components/WhatsAppButton';
import Footer from '../../../components/Footer';
import ImageGallery from '../../../components/ProductPage/ImageGallery';
import SizeSelector from '../../../components/ProductPage/SizeSelector';
import QuantitySelector from '../../../components/ProductPage/QuantitySelector';
import ProductDetails from '../../../components/ProductPage/ProductDetails';
import ReviewsSection from '../../../components/ProductPage/ReviewsSection';
import RelatedProducts from '../../../components/ProductPage/RelatedProducts';
import productsData from '../../../data/products.json';
import { CHECKOUT_STORAGE_KEY, createTemporaryOrderId } from '@/lib/checkout';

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

export default function ProductPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const productId = parseInt(params.id);
  const product = productsData.find((p) => p.id === productId) as Product | undefined;

  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="min-h-screen bg-surface text-ink">
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="text-center space-y-6">
            <h1 className="text-4xl font-semibold text-white">Product Not Found</h1>
            <p className="text-accent text-lg">The product you are looking for does not exist.</p>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-black transition hover:bg-white/90"
            >
              Back to Shop
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const discount = Math.round(((product.originalPrice - product.discountPrice) / product.originalPrice) * 100);

  const handleOrder = () => {
    const productUrl = window.location.href;
    const message = encodeURIComponent(
      `Hello, I would like to order this product.

Product: ${product.name}
Price: ₹${product.discountPrice}

Description:
${product.description}

Product Image:
${product.image}

Product Link:
${productUrl}

Size: ${selectedSize}
Quantity: ${quantity}

Please provide availability and delivery details.`
    );
    const whatsappUrl = `https://api.whatsapp.com/send?phone=917559421641&text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleContinueToCheckout = () => {
    const checkoutData = {
      productId: product.id,
      productName: product.name,
      selectedSize,
      quantity,
      productPrice: product.discountPrice,
      orderId: createTemporaryOrderId(),
    };

    window.sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(checkoutData));
    router.push('/checkout');
  };

  // Get related products (same category, different product)
  const relatedProducts = productsData
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />
      <WhatsAppButton />

      <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-6 py-8 lg:px-10 lg:py-14">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-12 flex items-center gap-2 text-sm text-accent"
        >
          <Link href="/" className="hover:text-white transition">Home</Link>
          <span>/</span>
          <Link href="/" className="hover:text-white transition">{product.category}</Link>
          <span>/</span>
          <span className="text-white">{product.name}</span>
        </motion.div>

        {/* Product Main Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-24 grid gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-16"
        >
          {/* Image Gallery */}
          <ImageGallery product={product} />

          {/* Product Info */}
          <div className="space-y-9 lg:sticky lg:top-28">
            {/* Category */}
            <div>
              <p className="mb-4 text-xs uppercase tracking-[0.35em] text-accent">{product.category}</p>
            </div>

            {/* Name and Rating */}
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold leading-[1.08] text-white lg:text-[2.75rem]">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-sm text-accent">(124 reviews)</span>
              </div>
            </div>

            {/* Price Section */}
            <div className="space-y-2 rounded-[24px] border border-white/10 bg-white/[0.04] p-7">
              <div className="flex items-baseline gap-3">
                <p className="text-4xl font-bold text-white">₹{product.discountPrice.toLocaleString()}</p>
                <p className="text-xl text-accent line-through">₹{product.originalPrice.toLocaleString()}</p>
              </div>
              <p className="text-sm text-green-400 font-medium">{discount}% off • Save ₹{(product.originalPrice - product.discountPrice).toLocaleString()}</p>
            </div>

            {/* Description */}
            <p className="text-base leading-8 text-accent">{product.description}</p>

            {/* Size Selection */}
            <SizeSelector sizes={product.sizes} selectedSize={selectedSize} onSizeChange={setSelectedSize} />

            {/* Quantity */}
            <QuantitySelector quantity={quantity} onQuantityChange={setQuantity} />

            {/* Order Button */}
            <button
              onClick={handleOrder}
              className="w-full bg-white text-black font-semibold py-4 rounded-full text-lg uppercase tracking-[0.16em] transition hover:bg-white/90 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 1a1 1 0 011-1h2.153a1 1 0 01.986.823l.22 1.312h2.325l.22-1.312A1 1 0 0110.847 0h2.306a1 1 0 01.986.823l.22 1.312h2.325l.22-1.312a1 1 0 01.986-.823h2.153a1 1 0 011 1v2h1a1 1 0 011 1v2h1a1 1 0 110 2h-1v8a3 3 0 01-3 3H5a3 3 0 01-3-3V8H1a1 1 0 110-2h1V4a1 1 0 011-1h1V2z" />
              </svg>
              Order on WhatsApp
            </button>

            <button
              type="button"
              onClick={handleContinueToCheckout}
              className="w-full rounded-full border border-white/30 bg-white/5 py-4 text-lg font-semibold uppercase tracking-[0.16em] text-white transition hover:border-white/60 hover:bg-white/10"
            >
              Continue to Checkout
            </button>

            {/* Availability */}
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.55)]" aria-hidden />
              <span>In stock</span>
            </div>
          </div>
        </motion.div>

        {/* Product Details Section */}
        <ProductDetails product={product} />

        {/* Reviews Section */}
        <ReviewsSection />

        {/* Related Products */}
        {relatedProducts.length > 0 && <RelatedProducts products={relatedProducts} />}
      </main>

      <Footer />
    </div>
  );
}
