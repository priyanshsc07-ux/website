'use client';

import Link from 'next/link';

export default function HeroSection() {
  return (
    <section className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden isolate bg-[#0c0d10]" id="home">
      {/* Background Media: Video + Poster fallback */}
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(60%_70%_at_72%_40%,#aeb4bf_0%,#4a4f59_38%,#0c0d10_75%)]">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="hero.jpg"
          className="h-full w-full object-cover object-[62%_top] md:object-[72%_top] block"
        >
          <source src="hero.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Dark gradient overlay to ensure text contrast and keep model face visible on the right */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none bg-gradient-to-r from-[#0c0d10]/95 via-[#0c0d10]/60 to-[#0c0d10]/5 max-md:bg-gradient-to-t max-md:from-[#0c0d10]/95 max-md:via-[#0c0d10]/60 max-md:to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-40 -z-10 pointer-events-none bg-gradient-to-t from-[#0c0d10] via-[#0c0d10]/80 to-transparent"
        aria-hidden="true"
      />

      {/* Top Navbar spacer so content doesn't bump top bar */}
      <div className="h-20 w-full" aria-hidden="true" />


      {/* Hero Body Content */}
      <div className="flex-1 flex flex-col justify-end px-[clamp(20px,5vw,64px)] pb-[clamp(28px,5vh,56px)] pt-12 z-10">
        <h1
          className="font-display font-black uppercase text-[clamp(70px,16vw,230px)] leading-[0.84] tracking-[-0.01em] text-[#f2f1ed] mb-[clamp(20px,3vh,36px)]"
          aria-label="Own every moment"
        >
          <span className="block overflow-hidden">
            <i className="block not-italic headline-rise-1">OWN</i>
          </span>
          <span className="block overflow-hidden">
            <i className="block not-italic headline-rise-2">EVERY</i>
          </span>
          <span className="block overflow-hidden">
            <i className="block not-italic headline-rise-3">MOMENT</i>
          </span>
        </h1>

        <div className="flex flex-wrap gap-5 md:gap-10 items-end justify-between">
          <p className="max-w-[44ch] text-[clamp(15px,1.3vw,18px)] leading-[1.55] text-[#c9ccd3]">
            Oversized fits in 240 GSM premium cotton. Built for college, creators and trendsetters. College students get 10% off.
          </p>

          <div className="flex gap-3 flex-wrap">
            <Link
              href="#shop"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-bold text-[15px] tracking-wider uppercase bg-[#f2f1ed] text-[#0c0d10] border border-[#f2f1ed] transition-all hover:bg-[#9bb8ff] hover:border-[#9bb8ff] hover:text-[#0c0d10]"
            >
              Shop the collection
            </Link>
            <a
              href="https://wa.me/917559421641?text=Hi%2C%20I%20want%20to%20order%20from%20DRAVON%20WEAR."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-bold text-[15px] tracking-wider uppercase text-[#f2f1ed] border border-[#f2f1ed]/50 transition-all hover:bg-white/10 hover:border-white"
            >
              Order on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Marquee Banner */}
      <div
        className="w-full border-t border-white/10 overflow-hidden whitespace-nowrap bg-[#0E0E12] py-7 select-none [mask-image:linear-gradient(to_right,transparent_0%,black_5%,black_95%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_5%,black_95%,transparent_100%)] z-10"
        role="region"
        aria-label="Announcements"
      >
        <div className="inline-flex w-max will-change-transform animate-marquee hover:[animation-play-state:paused]">
          <div className="inline-flex items-center gap-[60px] pr-[60px]">
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OWN EVERY MOMENT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#FFFFFF]">
              240 GSM COTTON
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OVERSIZED FIT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#A5B4FC]">
              FREE SHIPPING ABOVE ₹1000
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OWN EVERY MOMENT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#FFFFFF]">
              240 GSM COTTON
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OVERSIZED FIT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#A5B4FC]">
              FREE SHIPPING ABOVE ₹1000
            </span>
          </div>
          <div className="inline-flex items-center gap-[60px] pr-[60px]" aria-hidden="true">
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OWN EVERY MOMENT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#FFFFFF]">
              240 GSM COTTON
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OVERSIZED FIT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#A5B4FC]">
              FREE SHIPPING ABOVE ₹1000
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OWN EVERY MOMENT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#FFFFFF]">
              240 GSM COTTON
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#9CA3AF]">
              OVERSIZED FIT
            </span>
            <span className="font-['Bebas_Neue','Oswald',sans-serif] text-[22px] tracking-[0.05em] uppercase leading-none text-[#A5B4FC]">
              FREE SHIPPING ABOVE ₹1000
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

