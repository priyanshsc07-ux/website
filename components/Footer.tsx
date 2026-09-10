export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 pt-10 text-sm text-accent">
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <p className="text-base font-semibold text-white">DRAVON WEAR</p>
          <p className="mt-2 text-xs uppercase tracking-[0.28em] text-accent">Independent Fashion Label</p>
          <p className="mt-2 leading-6">Founded by Priyansh Shyam Chandnani</p>
          <p className="mt-4 max-w-sm leading-7">Luxury Streetwear For The New Generation. Premium oversized fits with modern minimal styling.</p>
        </div>
        <div>
          <p className="text-base font-semibold text-white">Contact</p>
          <p className="mt-4">WhatsApp: +91 75594 21641</p>
          <p>Email: dravon.wear1@gmail.com</p>
        </div>
        <div>
          <p className="text-base font-semibold text-white">Stay updated</p>
          <a
            href="https://www.instagram.com/dravonwear/"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:border-white/40 hover:bg-white/10"
          >
            Instagram @dravonwear
          </a>
          <p className="mt-2">© 2026 DRAVON WEAR. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
