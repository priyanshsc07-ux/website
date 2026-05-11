'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export default function ReviewsSection() {
  const reviews = [
    {
      id: 1,
      name: 'Arjun K.',
      rating: 5,
      date: '2 weeks ago',
      title: 'Best quality tee ever!',
      text: 'The material is incredibly soft and the oversized fit is perfect—exactly what I wanted for daily wear. Highly recommend.',
      verified: true,
    },
    {
      id: 2,
      name: 'Priya M.',
      rating: 5,
      date: '1 month ago',
      title: 'Premium feel at great price',
      text: 'Worth every penny. The color is accurate, sizing is true to size, and the packaging is premium. Great experience!',
      verified: true,
    },
    {
      id: 3,
      name: 'Rohan S.',
      rating: 4,
      date: '1 month ago',
      title: 'Exactly the silhouette I wanted',
      text: 'Excellent quality. Maybe a bit more oversized than expected but that is the design language. Perfect for casual wear.',
      verified: true,
    },
  ];

  const ratingBreakdown = [
    { stars: 5, count: 89 },
    { stars: 4, count: 24 },
    { stars: 3, count: 8 },
    { stars: 2, count: 2 },
    { stars: 1, count: 1 },
  ];

  return (
    <div className="space-y-12">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold text-white">Customer Reviews</h2>
        <p className="text-accent">Read what our customers think about this product</p>
      </div>

      <div className="grid lg:grid-cols-[300px_1fr] gap-12">
        {/* Rating Summary */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="space-y-6 p-8 rounded-2xl bg-white/5 border border-white/10 h-fit"
        >
          <div className="text-center space-y-2">
            <div className="text-5xl font-bold text-white">4.9</div>
            <div className="flex items-center justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-sm text-accent">Based on 124 reviews</p>
          </div>

          {/* Rating Breakdown */}
          <div className="space-y-3 pt-6 border-t border-white/10">
            {ratingBreakdown.map((item) => (
              <div key={item.stars} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-accent">{item.stars}★</span>
                  <span className="text-white/60">{item.count}</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(item.count / 89) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: item.stars * 0.1 }}
                    className="h-full bg-yellow-500 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/#contact"
            className="flex w-full items-center justify-center rounded-xl bg-white py-3 text-center text-sm font-semibold uppercase tracking-[0.12em] text-black transition hover:bg-white/90"
          >
            Share feedback
          </Link>
        </motion.div>

        {/* Reviews List */}
        <div className="space-y-6">
          {reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="p-6 rounded-2xl border border-white/10 hover:bg-white/5 transition"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-semibold text-white">{review.name}</p>
                      {review.verified && (
                        <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full flex items-center gap-1">
                          ✓ Verified
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-4 h-4 ${i < review.rating ? 'text-yellow-500' : 'text-white/20'}`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-sm text-accent">{review.date}</span>
                    </div>
                  </div>
                </div>

                {/* Review Content */}
                <div className="space-y-2">
                  <h4 className="font-semibold text-white">{review.title}</h4>
                  <p className="text-accent leading-6">{review.text}</p>
                </div>

              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
