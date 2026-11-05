'use client';

const faqs = [
  {
    question: 'How many days for delivery?',
    answer: 'Orders are processed quickly with fast delivery for most locations. Delivery times vary by region.',
  },
  {
    question: 'Can I exchange size?',
    answer: 'Yes, size exchange is available. Reach out through WhatsApp or email and we will guide you through the process.',
  },
  {
    question: 'Do you offer COD?',
    answer: 'Cash on delivery is available for eligible orders within the specified delivery areas.',
  },
  {
    question: 'How to order through WhatsApp?',
    answer: 'Click the order button on any product card or use the floating WhatsApp button to start the chat directly with your pre-filled order details.',
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="mt-28 space-y-10">
      <div className="space-y-3 text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-[#9bb8ff] font-bold">FAQ</p>
        <h2 className="font-display font-black text-4xl sm:text-5xl uppercase tracking-tight text-[#f2f1ed]">
          Common Questions Answered
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {faqs.map((item) => (
          <article
            key={item.question}
            className="rounded-[24px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-7 transition-all duration-300 hover:border-[#9bb8ff]/40"
          >
            <h3 className="font-display font-bold text-2xl tracking-[0.02em] text-[#f2f1ed] mb-3">
              {item.question}
            </h3>
            <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#c9ccd3]">
              {item.answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
