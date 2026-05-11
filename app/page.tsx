'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm, ValidationError } from '@formspree/react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import AnimatedHeroBackground from '../components/AnimatedHeroBackground';
import productsData from '../data/products.json';

const categories = ["all", 'oversized tshirts', 'premium polos', 'streetwear hoodies', 'old money shirts'];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [state, handleSubmit] = useForm('mjglpjww');
  const products = useMemo(
    () =>
      activeCategory === "all"
      ? productsData
      : productsData.filter(
          (product) => product.category === activeCategory
        ),
  [activeCategory]
);
  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />
      <WhatsAppButton />

      <main className="mx-auto max-w-7xl px-6 py-6 lg:px-10">
        <section id="home" className="relative pt-24 lg:pt-28">
          <AnimatedHeroBackground />
          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75 }}
              className="space-y-16 pl-5 md:pl-8 lg:pl-12"
            >
              <p className="text-base uppercase tracking-[0.50em] text-accent">DRAVON WEAR</p>
              <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                Redefine Everyday Style
              </h1>
              <p className="max-w-2xl text-base leading-10 text-accent sm:text-lg">
                Premium oversized and old money inspired fashion built for confidence, presence, and modern street
                culture.
              </p>
              <div className="flex flex-wrap gap-6 pt-2">
                <a
                  href="/#shop"
                  className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white transition hover:border-white/30 hover:bg-white/10"
                >
                  Shop the drop
                </a>
                <a
                  href="/#about"
                  className="inline-flex items-center justify-center rounded-full border border-transparent bg-white/10 px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white/20"
                >
                  About brand
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#0f0f0f]/80 p-4 shadow-glow"
            >
              <img
                src="https://res.cloudinary.com/de9gbymdf/image/upload/v1778344900/da0409fc-6afb-4fa6-a810-9d8380c2462a_tsedbr.jpg"
                alt="Premium streetwear hero"
                className="h-[520px] w-full rounded-[28px] object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
            </motion.div>
          </div>
        </section>

        <section id="shop" className="mt-24 space-y-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75 }}
              className="space-y-3"
            >
              <p className="text-sm uppercase tracking-[0.35em] text-accent">Featured collection</p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Shop premium streetwear</h2>
            </motion.div>
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    activeCategory === category
                      ? 'border-white bg-white/10 text-white'
                      : 'border-white/10 text-accent hover:border-white/30 hover:text-white'
                  }`}
                >
                  {category === 'all' ? 'All categories' : category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-3 lg:grid-cols-2">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        <section id="collections" className="mt-24 grid gap-10 lg:grid-cols-[0.9fr_0.85fr] lg:items-center">
          <motion.div
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75 }}
            className="space-y-6 rounded-[28px] border border-white/10 bg-[#0f0f0f]/80 p-8 shadow-glow h-[680px]"
          >
            <p className="text-sm uppercase tracking-[0.39em] text-accent">Dravon wear</p>
            <h3 className="text-3xl font-semibold text-white">New arrivals with timeless luxury details</h3>
            <p className="text-base leading-8 text-zinc-400">
              DRAVON WEAR blends oversized silhouettes, premium fabrics and modern
              minimalism into everyday luxury. Inspired by street culture and modern
              fashion aesthetics, every piece is designed to deliver comfort,
              confidence and timeless style.
              <br />
              Built for college culture, creators and trendsetters — our collections
              focus on bold fits, clean detailing and elevated basics that stand out
              without trying too hard.
              <br />
              From statement oversized tees to premium everyday essentials, DRAVON
              WEAR represents a lifestyle driven by confidence, individuality and
              modern street fashion.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-accent">Special offer</p>
                <p className="mt-2 text-lg font-semibold">college students get 10% off</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-accent">Shipping</p>
                <p className="mt-2 text-lg font-semibold">Free shipping above ₹1000</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75 }}
            className="grid gap-4"
          >
            <img
              src="https://res.cloudinary.com/de9gbymdf/image/upload/v1778422418/ChatGPT_Image_May_10_2026_07_43_14_PM_j6wyaq.png"
              alt="Premium fashion collection"
              className="h-[420px] w-full rounded-[32px] object-cover"
            />
            <img
              src="https://res.cloudinary.com/de9gbymdf/image/upload/v1778422483/ChatGPT_Image_May_10_2026_07_44_25_PM_lyrw8o.png"
              alt="Streetwear styling"
              className="h-[260px] w-full rounded-[32px] object-cover"
            />
          </motion.div>
        </section>

        <section id="about" className="mt-24 space-y-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_0.75fr] lg:items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75 }}
              className="space-y-4"
            >
              <p className="text-sm uppercase tracking-[0.35em] text-accent">About DRAVON WEAR</p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Modern luxury streetwear built for confidence.</h2>
              <p className="max-w-2xl text-base leading-8 text-accent">
                DRAVON WEAR represents modern luxury streetwear inspired by oversized fashion and old money
                aesthetics. Designed for the generation that values confidence, simplicity, and premium styling.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-accent">Fabric</p>
                  <p className="mt-3 text-lg font-semibold">240 gsm premium cotton</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-accent">Fit</p>
                  <p className="mt-3 text-lg font-semibold">Oversized with refined tailoring</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75 }}
              className="rounded-[32px] border border-white/10 bg-[#0f0f0f]/80 p-2 shadow-glow"
            >
              <img
                src="https://res.cloudinary.com/de9gbymdf/image/upload/v1778400310/WhatsApp_Image_2026-05-10_at_12.59.40_PM_zaphqz.jpg"
                alt="DRAVON WEAR brand aesthetic"
                className="h-full w-full rounded-[28px] object-cover"
              />
            </motion.div>
          </div>
        </section>

        <section id="contact" className="mt-24 rounded-[32px] border border-white/10 bg-[#0f0f0f]/80 p-8 shadow-glow">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75 }}
              className="space-y-4"
            >
              <p className="text-sm uppercase tracking-[0.35em] text-accent">Contact</p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Reach out for orders and styling support.</h2>
              <p className="max-w-xl text-base leading-7 text-accent">
                Send a quick message to learn more about fit, availability, or custom styling. Contact is handled directly with a free form service.
              </p>
            </motion.div>
            {state.succeeded ? (
              <div className="rounded-[32px] border border-white/10 bg-white/5 p-10 text-center">
                <p className="text-xl font-semibold text-white">Thanks for reaching out!</p>
                <p className="mt-3 text-base leading-7 text-accent">Your message has been sent. We’ll get back to you shortly.</p>
              </div>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.75, delay: 0.1 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <input type="hidden" name="_subject" value="DRAVON WEAR Contact Request" />
                <input type="hidden" name="_template" value="box" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your name"
                    required
                    className="w-full rounded-3xl border border-white/10 bg-black/60 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                  />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Your email"
                    required
                    className="w-full rounded-3xl border border-white/10 bg-black/60 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                  />
                </div>
                <ValidationError prefix="Email" field="email" errors={state.errors} />
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="What would you like to know?"
                  required
                  className="w-full rounded-[28px] border border-white/10 bg-black/60 px-4 py-4 text-sm text-white outline-none transition focus:border-white/30"
                />
                <ValidationError prefix="Message" field="message" errors={state.errors} />
                <button
                  type="submit"
                  disabled={state.submitting}
                  className="inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {state.submitting ? 'Sending...' : 'Send inquiry'}
                </button>
              </motion.form>
            )}
          </div>
        </section>

        <Testimonials />
        <FAQ />

        <Footer />
      </main>
    </div>
  );
}
