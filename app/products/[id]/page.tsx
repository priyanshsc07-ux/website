'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import WhatsAppButton from '../../../components/WhatsAppButton';
import Footer from '../../../components/Footer';
import ImageGallery from '../../../components/ProductPage/ImageGallery';
import SizeSelector from '../../../components/ProductPage/SizeSelector';
import QuantitySelector from '../../../components/ProductPage/QuantitySelector';
import ProductDetails from '../../../components/ProductPage/ProductDetails';
import ReviewsSection from '../../../components/ProductPage/ReviewsSection';
import RelatedProducts from '../../../components/ProductPage/RelatedProducts';
import CheckoutModal from '../../../components/ProductPage/CheckoutModal';
import productsData from '../../../data/products.json';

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
  inStock?: boolean;
};

export default function ProductPage({ params }: { params: { id: string } }) {
  const productId = parseInt(params.id, 10);
  const [product, setProduct] = useState<Product | undefined>(() =>
    productsData.find((p) => p.id === productId) as Product | undefined
  );
  const [loading, setLoading] = useState(!product);

  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Sync dynamic product from API
  useEffect(() => {
    fetch(`/api/products/${productId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.product) {
          setProduct(data.product);
          if (Array.isArray(data.product.sizes) && data.product.sizes.length > 0) {
            setSelectedSize(data.product.sizes[0]);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0c0d10] text-[#f2f1ed]">
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-32 text-center">
          <div className="inline-block animate-spin h-8 w-8 rounded-full border-2 border-[#9bb8ff] border-t-transparent" />
          <p className="mt-4 text-xs uppercase tracking-widest text-[#8b93a1]">Loading Product Details...</p>
        </main>
        <Footer />
      </div>
    );
  }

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
      `Hello, I would like to order this product from DRAVON WEAR.

Product: ${product.name}
Price: ₹${product.discountPrice}

Size: ${selectedSize}
Quantity: ${quantity}

Product Link: ${productUrl}

Please confirm availability and delivery details.`
    );
    const whatsappUrl = `https://api.whatsapp.com/send?phone=917559421641&text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  // Get related products (different product)
  const relatedProducts = productsData
    .filter((p) => p.id !== product.id)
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
          <div className="space-y-8 lg:sticky lg:top-28">
            {/* Category */}
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.35em] text-accent">{product.category}</p>
            </div>

            {/* Name and Rating */}
            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-[1.1] text-white lg:text-[2.5rem]">{product.name}</h1>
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
            <div className="space-y-2 rounded-[24px] border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-baseline gap-3">
                <p className="text-4xl font-bold text-white">₹{product.discountPrice.toLocaleString()}</p>
                <p className="text-xl text-accent line-through">₹{product.originalPrice.toLocaleString()}</p>
              </div>
              <p className="text-sm text-green-400 font-medium">{discount}% off • Save ₹{(product.originalPrice - product.discountPrice).toLocaleString()}</p>
            </div>

            {/* Description */}
            <p className="text-base leading-7 text-zinc-300">{product.description}</p>

            {/* Size Selection */}
            <SizeSelector sizes={product.sizes} selectedSize={selectedSize} onSizeChange={setSelectedSize} />

            {/* Quantity */}
            <QuantitySelector quantity={quantity} onQuantityChange={setQuantity} />

            {/* Order & Checkout Buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full bg-white text-black font-bold py-4 rounded-full text-sm uppercase tracking-[0.16em] transition hover:bg-white/90 flex items-center justify-center gap-2 shadow-lg"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Buy Now · Pay Online / QR
              </button>

              <button
                type="button"
                onClick={handleOrder}
                className="w-full border border-white/20 bg-black/40 text-emerald-400 font-semibold py-3.5 rounded-full text-xs uppercase tracking-[0.16em] transition hover:bg-emerald-950/20 hover:border-emerald-500/40 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.77 14.07c-.24.67-1.4 1.24-1.93 1.29-.49.05-.98.08-3.18-.83-2.62-1.08-4.31-3.74-4.44-3.92-.13-.17-1.06-1.41-1.06-2.69 0-1.28.67-1.91.91-2.17.24-.26.52-.33.7-.33.18 0 .36 0 .52.01.17.01.39-.06.61.47.23.55.78 1.91.85 2.05.07.14.12.3.02.49-.09.19-.14.3-.28.47-.14.16-.3.37-.43.49-.14.14-.29.29-.12.58.17.28.74 1.22 1.59 1.98 1.09.98 2.01 1.28 2.3 1.42.29.14.46.12.63-.08.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.14.26.09 1.66.78 1.95.92.29.14.48.22.55.34.07.12.07.7-.17 1.37z" />
                </svg>
                Order on WhatsApp
              </button>
            </div>

            {/* Availability */}
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.55)]" aria-hidden />
              <span>In stock • 100% Genuine 240 GSM Cotton</span>
            </div>
          </div>
        </motion.div>

        {/* Product Details Section */}
        <ProductDetails product={product} />

        {/* Reviews Section */}
        <ReviewsSection />

        {/* Related Products */}
        {relatedProducts.length > 0 && <RelatedProducts products={relatedProducts} />}

        {/* Checkout Modal */}
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          product={product}
          selectedSize={selectedSize}
          quantity={quantity}
        />
      </main>

      <Footer />
    </div>
  );
}
