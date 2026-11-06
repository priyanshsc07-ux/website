'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm, ValidationError } from '@formspree/react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import ProductCard from '../components/ProductCard';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';
import defaultProductsData from '../data/products.json';

const DEFAULT_CATEGORIES = ['all', 'oversized tshirts', 'premium polos', 'streetwear hoodies', 'old money shirts'];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [productsList, setProductsList] = useState<any[]>(defaultProductsData);
  const [state, handleSubmit] = useForm('mjglpjww');

  // Fetch dynamic products from the API on mount
  useEffect(() => {
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.products) && data.products.length > 0) {
          setProductsList(data.products);
        }
      })
      .catch(() => {
        // Fallback to defaultProductsData on network error
      });
  }, []);

  // Dynamically include any new categories added via Admin Dashboard
  const dynamicCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    productsList.forEach((p) => {
      if (p.category) set.add(p.category.toLowerCase());
    });
    return Array.from(set);
  }, [productsList]);

  const products = useMemo(() => {
    // Customers only see products marked as available / in stock
    const available = productsList.filter((p) => p.inStock !== false);
    const pool = available.length > 0 ? available : productsList;
    return activeCategory === 'all'
      ? pool
      : pool.filter((product) => product.category?.toLowerCase() === activeCategory.toLowerCase());
  }, [productsList, activeCategory]);

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#f2f1ed]">
      <Navbar />

      {/* FULL-SCREEN HERO SECTION FROM DRAVON-HERO.HTML */}
      <HeroSection />

      {/* MAIN CONTAINER */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-12">
        {/* SHOP / FEATURED COLLECTION SECTION */}
        <section id="shop" className="space-y-10 pt-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.35em] text-[#9bb8ff] font-bold">Featured Collection</p>
              <h2 className="font-display font-black text-4xl sm:text-5xl uppercase tracking-tight text-[#f2f1ed]">
                Shop Premium Streetwear
              </h2>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2.5">
              {dynamicCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all ${
                    activeCategory === category
                      ? 'border-[#9bb8ff] bg-[#9bb8ff] text-[#0c0d10]'
                      : 'border-[rgba(242,241,237,0.18)] text-[#8b93a1] hover:border-[#f2f1ed] hover:text-[#f2f1ed]'
                  }`}
                >
                  {category === 'all' ? 'All categories' : category}
                </button>
              ))}
            </div>
          </div>

          {/* Centered Large Product Cards Grid (3-4 columns desktop, 1 column mobile) */}
          <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 max-w-4xl mx-auto">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* COLLECTIONS / NEW ARRIVALS */}
        <section id="collections" className="mt-28">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div className="space-y-6 rounded-[28px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-8 sm:p-10">
              <p className="text-xs uppercase tracking-[0.35em] text-[#9bb8ff] font-bold">Dravon Wear</p>
              <h3 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-[#f2f1ed]">
                New arrivals with timeless luxury details
              </h3>
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#c9ccd3]">
                DRAVON WEAR blends oversized silhouettes, premium fabrics and modern minimalism into everyday luxury.
                Inspired by street culture and modern fashion aesthetics, every piece is designed to deliver comfort,
                confidence and timeless style.
              </p>
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#c9ccd3]">
                Built for college culture, creators and trendsetters — our collections focus on bold fits, clean detailing and
                elevated basics that stand out without trying too hard.
              </p>
              <div className="pt-2">
                <a
                  href="#shop"
                  className="inline-flex items-center gap-2 rounded-full border border-[rgba(242,241,237,0.25)] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f2f1ed] transition hover:bg-[#9bb8ff] hover:border-[#9bb8ff] hover:text-[#0c0d10]"
                >
                  Explore Drop
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] shadow-2xl">
              <img
                src="https://res.cloudinary.com/de9gbymdf/image/upload/q_auto/f_auto/v1780840981/13ad78d4-8759-4110-b4ac-b15aaf6d29ed_bndu4y.jpg"
                alt="Premium fashion collection"
                className="w-full h-full min-h-[440px] max-h-[560px] object-cover"
              />
            </div>
          </div>
        </section>

        {/* ABOUT & INFO STRIP WITH SMALL CARDS AND SIMPLE ICONS */}
        <section id="about" className="mt-28 space-y-10">
          <div className="space-y-4 max-w-3xl">
            <p className="text-xs uppercase tracking-[0.35em] text-[#9bb8ff] font-bold">About DRAVON WEAR</p>
            <h2 className="font-display font-black text-4xl sm:text-5xl uppercase tracking-tight text-[#f2f1ed]">
              Modern luxury streetwear built for confidence.
            </h2>
            <p className="text-[16px] leading-[1.75] text-[#c9ccd3]">
              DRAVON WEAR represents modern luxury streetwear inspired by oversized fashion and old money aesthetics. Designed for the generation that values comfort, simplicity, and premium styling.
            </p>
          </div>

          {/* Info Strip (Offer, Shipping, Fabric, Fit) - Small cards with simple icons */}
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Special Offer */}
            <div className="rounded-[22px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-6 transition-all hover:border-[#9bb8ff]/40">
              <div className="h-10 w-10 rounded-xl bg-[#9bb8ff]/10 flex items-center justify-center text-[#9bb8ff] mb-4">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#8b93a1] font-semibold">Offer</p>
              <h4 className="mt-2 font-display font-bold text-xl uppercase tracking-tight text-[#f2f1ed]">
                College students get 10% off
              </h4>
            </div>

            {/* Card 2: Free Shipping */}
            <div className="rounded-[22px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-6 transition-all hover:border-[#9bb8ff]/40">
              <div className="h-10 w-10 rounded-xl bg-[#9bb8ff]/10 flex items-center justify-center text-[#9bb8ff] mb-4">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
              </div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#8b93a1] font-semibold">Shipping</p>
              <h4 className="mt-2 font-display font-bold text-xl uppercase tracking-tight text-[#f2f1ed]">
                Free shipping above ₹1000
              </h4>
            </div>

            {/* Card 3: Fabric */}
            <div className="rounded-[22px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-6 transition-all hover:border-[#9bb8ff]/40">
              <div className="h-10 w-10 rounded-xl bg-[#9bb8ff]/10 flex items-center justify-center text-[#9bb8ff] mb-4">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#8b93a1] font-semibold">Fabric</p>
              <h4 className="mt-2 font-display font-bold text-xl uppercase tracking-tight text-[#f2f1ed]">
                240 gsm premium cotton
              </h4>
            </div>

            {/* Card 4: Fit */}
            <div className="rounded-[22px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-6 transition-all hover:border-[#9bb8ff]/40">
              <div className="h-10 w-10 rounded-xl bg-[#9bb8ff]/10 flex items-center justify-center text-[#9bb8ff] mb-4">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16M4 12h16M4 18h7" />
                </svg>
              </div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#8b93a1] font-semibold">Fit</p>
              <h4 className="mt-2 font-display font-bold text-xl uppercase tracking-tight text-[#f2f1ed]">
                Oversized with refined tailoring
              </h4>
            </div>
          </div>
        </section>

        {/* CONTACT FORM SECTION */}
        <section
          id="contact"
          className="mt-28 rounded-[28px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-8 sm:p-10"
        >
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr_0.8fr] lg:items-start">
            {/* Left Description */}
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.35em] text-[#9bb8ff] font-bold">Contact</p>
              <h2 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-[#f2f1ed]">
                Reach out for orders and styling support.
              </h2>
              <p className="text-[15px] leading-relaxed text-[#c9ccd3]">
                Send a quick message to learn more about fit, availability, or custom styling. Contact is handled directly with a free form service.
              </p>
              <div className="pt-2 text-sm text-[#8b93a1] space-y-1">
                <p>WhatsApp: <span className="text-[#f2f1ed]">+91 75594 21641</span></p>
                <p>Email: <span className="text-[#f2f1ed]">dravon.wear1@gmail.com</span></p>
              </div>
            </div>

            {/* Middle Form with Clearly Visible Input Borders */}
            {state.succeeded ? (
              <div className="rounded-[24px] border border-[#9bb8ff]/40 bg-[#9bb8ff]/10 p-8 text-center space-y-2">
                <p className="font-display font-bold text-2xl text-[#f2f1ed]">Thanks for reaching out!</p>
                <p className="text-sm text-[#c9ccd3]">Your message has been sent. We’ll get back to you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" name="_subject" value="DRAVON WEAR Contact Request" />
                <input type="hidden" name="_template" value="box" />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b93a1] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      placeholder="e.g. Rahul Sharma"
                      required
                      className="w-full rounded-2xl border border-[rgba(242,241,237,0.25)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder:text-[#8b93a1]/60 outline-none transition focus:border-[#9bb8ff] focus:ring-1 focus:ring-[#9bb8ff]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b93a1] mb-1.5">
                      Your Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="you@example.com"
                      required
                      className="w-full rounded-2xl border border-[rgba(242,241,237,0.25)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder:text-[#8b93a1]/60 outline-none transition focus:border-[#9bb8ff] focus:ring-1 focus:ring-[#9bb8ff]"
                    />
                    <ValidationError prefix="Email" field="email" errors={state.errors} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b93a1] mb-1.5">
                    Your Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    placeholder="What would you like to know about sizes, fits, or orders?"
                    required
                    className="w-full rounded-2xl border border-[rgba(242,241,237,0.25)] bg-[#0c0d10] px-4 py-3 text-sm text-[#f2f1ed] placeholder:text-[#8b93a1]/60 outline-none transition focus:border-[#9bb8ff] focus:ring-1 focus:ring-[#9bb8ff]"
                  />
                  <ValidationError prefix="Message" field="message" errors={state.errors} />
                </div>

                <button
                  type="submit"
                  disabled={state.submitting}
                  className="w-full rounded-full bg-[#f2f1ed] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0c0d10] transition hover:bg-[#9bb8ff] disabled:opacity-50"
                >
                  {state.submitting ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            )}

            {/* Right Brand Card (Kept, but smaller and tighter as requested) */}
            <div className="overflow-hidden rounded-[20px] border border-[rgba(242,241,237,0.12)] bg-[#0c0d10] max-w-[280px] mx-auto lg:mx-0 w-full">
              <img
                src="https://res.cloudinary.com/de9gbymdf/image/upload/v1778400310/WhatsApp_Image_2026-05-10_at_12.59.40_PM_zaphqz.jpg"
                alt="DRAVON WEAR aesthetic"
                className="w-full h-auto aspect-square object-cover"
              />
              <div className="p-4 text-center">
                <p className="font-display font-bold text-lg uppercase tracking-wider text-[#f2f1ed]">DRAVON WEAR</p>
                <p className="text-[11px] text-[#8b93a1] uppercase tracking-[0.2em]">Luxury Streetwear</p>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOMER REVIEWS */}
        <Testimonials />

        {/* FAQ */}
        <FAQ />

        {/* FOOTER */}
        <Footer />
      </main>
    </div>
  );
}
