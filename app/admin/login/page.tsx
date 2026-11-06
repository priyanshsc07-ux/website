'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError('Please provide both username and password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || 'Invalid credentials. Please verify and try again.');
        setLoading(false);
        return;
      }

      // Success - redirect to dashboard
      router.push(data.redirect || '/admin/dashboard');
      router.refresh();
    } catch {
      setError('Network error. Unable to reach authentication service.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#f2f1ed] flex flex-col justify-between selection:bg-[#9bb8ff] selection:text-[#0c0d10]">
      {/* Top Bar */}
      <header className="p-6 sm:p-8 flex items-center justify-between border-b border-[rgba(242,241,237,0.08)]">
        <Link href="/" className="group flex items-center gap-3">
          <span className="font-display font-black text-2xl tracking-[0.05em] uppercase text-[#f2f1ed] group-hover:text-[#9bb8ff] transition-colors">
            DRAVON WEAR
          </span>
          <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#9bb8ff] border border-[#9bb8ff]/30 px-2.5 py-0.5 rounded-full">
            Admin
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs uppercase tracking-[0.16em] text-[#8b93a1] hover:text-[#f2f1ed] transition-colors"
        >
          ← Return to Store
        </Link>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          <div className="relative rounded-[28px] border border-[rgba(242,241,237,0.12)] bg-[#12141a] p-8 sm:p-10 shadow-[0_25px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl">
            {/* Ambient Accent Light */}
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-20 bg-[#9bb8ff]/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="space-y-2 text-center mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#9bb8ff]">
                Management Portal
              </p>
              <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-[#f2f1ed]">
                Admin Sign In
              </h1>
              <p className="text-sm text-[#8b93a1]">
                Authenticate to manage products, catalog prices, sizes, and stock.
              </p>
            </div>

            {/* Error Notification */}
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-medium text-rose-200 flex items-start gap-3 animate-fade"
              >
                <svg
                  className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username Field */}
              <div className="space-y-2">
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#c9ccd3]"
                >
                  Admin Username
                </label>
                <div className="relative">
                  <input
                    id="admin-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin"
                    className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3.5 text-sm text-[#f2f1ed] placeholder-[#5a6270] transition-colors focus:border-[#9bb8ff] focus:outline-none focus:ring-1 focus:ring-[#9bb8ff]"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#c9ccd3]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] font-medium tracking-wider uppercase text-[#9bb8ff] hover:text-[#f2f1ed] transition-colors"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-2xl border border-[rgba(242,241,237,0.14)] bg-[#0c0d10] px-4 py-3.5 text-sm text-[#f2f1ed] placeholder-[#5a6270] transition-colors focus:border-[#9bb8ff] focus:outline-none focus:ring-1 focus:ring-[#9bb8ff]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#f2f1ed] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#0c0d10] transition-all hover:bg-[#9bb8ff] hover:shadow-[0_0_25px_rgba(155,184,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-[#0c0d10]"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Verifying...
                  </>
                ) : (
                  'Access Dashboard →'
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-xs text-[#5a6270]">
        DRAVON WEAR &copy; {new Date().getFullYear()} — Secure Brand Admin Interface
      </footer>
    </div>
  );
}

