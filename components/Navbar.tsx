import { motion } from 'framer-motion';

const navItems = [
  { label: 'home', href: '#home' },
  { label: 'shop', href: '#shop' },
  { label: 'collections', href: '#collections' },
  { label: 'about', href: '#about' },
  { label: 'contact', href: '#contact' }
];

export default function Navbar() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <a href="#home" className="flex items-center">
          <img
            src="https://res.cloudinary.com/de9gbymdf/image/upload/v1778421559/remove-bag_jicfcq.png"
            alt="DRAVON WEAR"
            className="h-16 w-auto"
          />
        </a>
        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm uppercase tracking-[0.2em] text-accent transition hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </motion.header>
  );
}
