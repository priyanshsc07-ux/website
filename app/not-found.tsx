'use client';

import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface text-ink flex flex-col justify-between">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-32 text-center space-y-6">
        <p className="text-sm uppercase tracking-[0.35em] text-accent">404 Error</p>
        <h1 className="text-4xl font-bold text-white sm:text-5xl">Page Not Found</h1>
        <p className="text-accent max-w-md mx-auto">
          The page you are looking for might have been moved or does not exist.
        </p>
        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.16em] text-black transition hover:bg-white/90"
          >
            Back to Home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

