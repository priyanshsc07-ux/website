'use client';

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#0c0d10]" aria-hidden="true">
      {/* Subtle deep gradient layers */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0c0d10] via-[#090a0d] to-[#060708]" />

      {/* Very faint icy ambient light at the top right, matching streetwear dark luxury aesthetic */}
      <div className="absolute -top-32 right-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(155,184,255,0.04)_0%,transparent_70%)] blur-3xl pointer-events-none" />
      <div className="absolute top-[45%] -left-32 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(155,184,255,0.025)_0%,transparent_70%)] blur-3xl pointer-events-none" />

      {/* Film grain noise texture */}
      <div className="film-grain-overlay" />
    </div>
  );
}
