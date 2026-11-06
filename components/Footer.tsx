export default function Footer() {
  return (
    <footer className="mt-28 border-t border-[rgba(242,241,237,0.12)] pt-12 pb-16">
      {/* Big Typographic Wordmark Above Footer */}
      <div className="overflow-hidden py-4 text-center select-none" aria-hidden="true">
        <h2 className="font-display font-black text-[clamp(44px,12vw,170px)] leading-[0.85] tracking-[-0.01em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-[#f2f1ed]/20 via-[#f2f1ed]/10 to-transparent">
          DRAVON WEAR
        </h2>
      </div>

      <div className="grid gap-10 md:grid-cols-3 pt-8 text-[15px] leading-relaxed text-[#c9ccd3]">
        {/* Brand Column */}
        <div className="space-y-3">
          <p className="font-display font-bold text-2xl uppercase tracking-wider text-[#f2f1ed]">
            DRAVON WEAR
          </p>
          <p className="text-xs uppercase tracking-[0.25em] text-[#9bb8ff] font-semibold">
            Independent Fashion Label
          </p>
          <p className="text-sm text-[#8b93a1]">
            Founded by Priyansh Shyam Chandnani
          </p>
          <p className="max-w-sm text-sm text-[#c9ccd3]">
            Luxury Streetwear For The New Generation. Premium oversized fits with modern minimal styling.
          </p>
        </div>

        {/* Contact Column */}
        <div className="space-y-3">
          <p className="font-display font-bold text-xl uppercase tracking-wider text-[#f2f1ed]">
            Contact & Support
          </p>
          <p>
            <span className="text-[#8b93a1]">WhatsApp:</span>{' '}
            <a
              href="https://wa.me/917559421641"
              target="_blank"
              rel="noreferrer"
              className="text-[#f2f1ed] hover:text-[#9bb8ff] transition-colors"
            >
              +91 75594 21641
            </a>
          </p>
          <p>
            <span className="text-[#8b93a1]">Email:</span>{' '}
            <a
              href="mailto:dravon.wear1@gmail.com"
              className="text-[#f2f1ed] hover:text-[#9bb8ff] transition-colors"
            >
              dravon.wear1@gmail.com
            </a>
          </p>
          <p className="text-xs text-[#8b93a1] pt-2">
            Available 7 days a week for sizing, fit queries and custom orders.
          </p>
        </div>

        {/* Social & Updates */}
        <div className="space-y-4">
          <p className="font-display font-bold text-xl uppercase tracking-wider text-[#f2f1ed]">
            Stay Updated
          </p>
          <a
            href="https://www.instagram.com/dravonwear/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[rgba(242,241,237,0.2)] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#f2f1ed] transition-all hover:border-[#9bb8ff] hover:bg-[#9bb8ff]/10 hover:text-[#9bb8ff]"
          >
            Instagram @dravonwear
          </a>
          <div className="flex items-center justify-between text-xs text-[#8b93a1]">
            <p>© 2026 DRAVON WEAR. All Rights Reserved.</p>
            <a
              href="/admin/login"
              className="text-[11px] text-[#5a6270] hover:text-[#9bb8ff] transition-colors uppercase tracking-wider"
              title="Admin Portal"
            >
              Staff Access
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
