'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'Shop', href: '/#shop' },
  { label: 'Collection', href: '/#collections' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0c0d10]/90 backdrop-blur-xl border-b border-[rgba(242,241,237,0.12)] shadow-[0_10px_30px_rgba(0,0,0,0.5)]'
          : 'bg-gradient-to-b from-[#0c0d10]/80 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-[clamp(20px,5vw,64px)] py-5">
        <Link href="/" className="flex items-center gap-2 group" aria-label="DRAVON WEAR home">
          <span className="font-display font-black text-2xl sm:text-3xl tracking-[0.04em] text-[#f2f1ed] transition-colors group-hover:text-[#9bb8ff]">
            DRAVON WEAR
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[14px] font-medium tracking-[0.05em] text-[#8b93a1] transition-colors hover:text-[#f2f1ed] focus-visible:outline-2 focus-visible:outline-[#9bb8ff]"
            >
              {item.label}
            </Link>
          ))}
          <a
            href="https://wa.me/917559421641?text=Hi%2C%20I%20want%20to%20order%20from%20DRAVON%20WEAR."
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-[rgba(242,241,237,0.2)] px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#f2f1ed] transition-all hover:border-[#9bb8ff] hover:bg-[#9bb8ff]/10 hover:text-[#9bb8ff]"
          >
            Order
          </a>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(242,241,237,0.18)] text-[#f2f1ed] transition hover:border-[#9bb8ff] hover:text-[#9bb8ff] md:hidden"
        >
          <span className="sr-only">Toggle Menu</span>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-[rgba(242,241,237,0.14)] bg-[#0c0d10]/98 backdrop-blur-2xl md:hidden overflow-hidden"
            aria-label="Mobile primary"
          >
            <div className="flex flex-col gap-1 px-6 py-5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-semibold uppercase tracking-[0.15em] text-[#8b93a1] transition hover:bg-white/5 hover:text-[#f2f1ed]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-[rgba(242,241,237,0.1)] mt-2">
                <a
                  href="https://wa.me/917559421641?text=Hi%2C%20I%20want%20to%20order%20from%20DRAVON%20WEAR."
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full text-center rounded-full bg-[#9bb8ff] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0c0d10]"
                >
                  Order on WhatsApp
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
