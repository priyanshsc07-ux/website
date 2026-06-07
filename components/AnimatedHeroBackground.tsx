'use client';

export default function AnimatedHeroBackground(): JSX.Element {
  const primaryImageUrl = 'https://res.cloudinary.com/de9gbymdf/image/upload/q_auto/f_auto/v1780820256/ef84c185-875c-4ba0-a61d-0248b2b52be4_xwkkrt.jpg';

  return (
    <div className="relative w-full flex items-center justify-center bg-black">
      <img
        src={primaryImageUrl}
        alt="Hero model"
        className="w-full h-auto object-contain max-w-full"
        style={{
          filter: 'brightness(1.05) contrast(1.08) saturate(1.04)',
          maxHeight: '100%',
        }}
        draggable={false}
      />
      <div className="absolute inset-0 pointer-events-none bg-black/10" aria-hidden="true" />
    </div>
  );
}

