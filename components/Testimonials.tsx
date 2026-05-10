import { motion } from 'framer-motion';

const reviews = [
  {
    quote: 'Perfect oversized fitting and premium quality.',
    author: 'Rohit K.'
  },
  {
    quote: 'Luxury feel at a very affordable price.',
    author: 'Aarav S.'
  },
  {
    quote: 'Best streetwear brand for college outfits.',
    author: 'Nikhil P.'
  }
];

export default function Testimonials() {
  return (
    <section className="mt-24 space-y-8" id="reviews">
      <div className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-accent">Customer reviews</p>
        <h2 className="text-3xl font-semibold text-white sm:text-4xl">What the new generation is saying</h2>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {reviews.map((review, index) => (
          <motion.div
            key={review.author}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            className="rounded-[32px] border border-white/10 bg-[#111111]/90 p-7 shadow-glow"
          >
            <p className="text-lg leading-8 text-accent">“{review.quote}”</p>
            <p className="mt-6 text-sm uppercase tracking-[0.3em] text-white/80">{review.author}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
