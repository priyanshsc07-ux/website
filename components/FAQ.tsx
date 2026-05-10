import { motion } from 'framer-motion';

const faqs = [
  {
    question: 'How many days for delivery?',
    answer: 'Orders are processed quickly with fast delivery for most locations. Delivery times vary by region.'
  },
  {
    question: 'Can I exchange size?',
    answer: 'Yes, size exchange is available. Reach out through WhatsApp or email and we will guide you through the process.'
  },
  {
    question: 'Do you offer COD?',
    answer: 'Cash on delivery is available for eligible orders within the specified delivery areas.'
  },
  {
    question: 'How to order through WhatsApp?',
    answer: 'Click the order button on any product card or use the floating WhatsApp button to start the message with your order details.'
  },
    
];

export default function FAQ() {
  return (
    <section id="faq" className="mt-24 space-y-8">
      <div className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-accent">FAQ</p>
        <h2 className="text-3xl font-semibold text-white sm:text-4xl">Common questions answered</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {faqs.map((item, index) => (
          <motion.article
            key={item.question}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: index * 0.08 }}
            className="rounded-[28px] border border-white/10 bg-[#0f0f0f]/80 p-6"
          >
            <h3 className="text-lg font-semibold text-white">{item.question}</h3>
            <p className="mt-3 text-sm leading-7 text-accent">{item.answer}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
