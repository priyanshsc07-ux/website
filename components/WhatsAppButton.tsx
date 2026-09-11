import { motion } from 'framer-motion';

export default function WhatsAppButton() {
  const message = encodeURIComponent(
    'Hi, I want to order from DRAVON WEAR.'
  );

  const whatsappUrl = `https://api.whatsapp.com/send?phone=917559421641&text=${message}`;

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noreferrer"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      className="fixed bottom-12 right-6 z-50 inline-flex items-center gap-2 rounded-full bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:bg-green-500 md:right-8"
    >
      <span className="flex items-center justify-center">
        <img
          src='https://res.cloudinary.com/de9gbymdf/image/upload/f_auto,q_auto,w_64,c_limit/v1778423070/images-removebg-preview_xn3tyi.png'
          alt="WhatsApp"
          className="h-5 w-5 object-contain"
          decoding="async"
        />
      </span>

      <span>Order on WhatsApp</span>
    </motion.a>
  );
}
