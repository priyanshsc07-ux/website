'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center px-6 text-center space-y-6">
      <h2 className="text-3xl font-bold">Something went wrong!</h2>
      <p className="text-zinc-400 max-w-md">An unexpected error occurred. Please try again.</p>
      <div className="flex gap-4">
        <button
          onClick={() => reset()}
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-wider text-black transition hover:bg-white/90"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-white/10"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

