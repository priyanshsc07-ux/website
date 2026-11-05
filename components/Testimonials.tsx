'use client';

const reviews = [
  {
    quote: 'Perfect oversized fitting and premium quality.',
    author: 'Rohit K.',
    location: 'Mumbai',
    rating: 5,
  },
  {
    quote: 'Luxury feel at a very affordable price.',
    author: 'Aarav S.',
    location: 'Delhi',
    rating: 5,
  },
  {
    quote: 'Best streetwear brand for college outfits.',
    author: 'Nikhil P.',
    location: 'Pune',
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="mt-28 space-y-10" id="reviews">
      <div className="space-y-3 text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-[#9bb8ff] font-bold">Customer Reviews</p>
        <h2 className="font-display font-black text-4xl sm:text-5xl uppercase tracking-tight text-[#f2f1ed]">
          What The Community Is Saying
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {reviews.map((review) => (
          <article
            key={review.author}
            className="flex flex-col justify-between rounded-[24px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-8 transition-all duration-300 hover:border-[#9bb8ff]/40"
          >
            <div className="space-y-4">
              {/* 5-Star Rating */}
              <div className="flex items-center gap-1.5 text-[#9bb8ff]">
                {[...Array(review.rating)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              {/* Review Quote */}
              <p className="text-[16px] leading-[1.65] text-[#f2f1ed] italic font-medium">
                &ldquo;{review.quote}&rdquo;
              </p>
            </div>

            {/* Author */}
            <div className="pt-6 mt-6 border-t border-[rgba(242,241,237,0.08)] flex items-center justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.15em] text-[#f2f1ed]">{review.author}</p>
                <p className="text-xs text-[#8b93a1]">{review.location}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
