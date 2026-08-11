'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import {
  calculateCheckoutTotals,
  CHECKOUT_STORAGE_KEY,
  CheckoutData,
  hasCompleteCustomerInformation,
  isValidCheckoutData,
  PaymentMethod,
} from '@/lib/checkout';

const paymentOptions: Array<{ value: PaymentMethod; label: string; description: string }> = [
  { value: 'phonepe', label: 'PhonePe', description: 'Pay securely using PhonePe' },
  { value: 'google-pay', label: 'Google Pay', description: 'Pay securely using Google Pay' },
  { value: 'whatsapp-payment', label: 'WhatsApp Payment', description: 'Use WhatsApp if PhonePe or Google Pay is not available' },
];

export default function PaymentPage() {
  const [checkout, setCheckout] = useState<CheckoutData | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | ''>('');
  const [error, setError] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSelected, setIsSelected] = useState(false);

  useEffect(() => {
    try {
      const storedCheckout = window.sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
      if (storedCheckout) {
        const parsedCheckout: unknown = JSON.parse(storedCheckout);
        if (isValidCheckoutData(parsedCheckout) && parsedCheckout.paymentPrepared && hasCompleteCustomerInformation(parsedCheckout.customer)) {
          setCheckout(parsedCheckout);
          setSelectedMethod(parsedCheckout.selectedPaymentMethod ?? '');
        }
      }
    } catch {
      window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedMethod || !checkout) {
      setError('Select a payment method to continue.');
      return;
    }

    const updatedCheckout = { ...checkout, selectedPaymentMethod: selectedMethod };
    window.sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(updatedCheckout));
    setCheckout(updatedCheckout);
    setError('');
    setIsSelected(true);
  };

  if (!isLoaded) return <div className="min-h-screen bg-surface" />;

  if (!checkout) {
    return (
      <div className="min-h-screen bg-surface text-ink">
        <Navbar />
        <main className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-6 py-32 lg:px-10">
          <div className="w-full max-w-lg rounded-[28px] border border-white/10 bg-white/[0.03] p-8 text-center shadow-glow sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">DRAVON WEAR</p>
            <h1 className="mt-4 text-3xl font-semibold text-white">No checkout session found</h1>
            <p className="mt-3 text-sm leading-6 text-accent">Return to checkout to prepare your order details.</p>
            <Link href="/checkout" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-black transition hover:bg-white/90">
              Back to Checkout
            </Link>
          </div>
        </main>
        <div className="mx-auto max-w-7xl px-6 pb-10 lg:px-10"><Footer /></div>
      </div>
    );
  }

  const { total } = calculateCheckoutTotals(checkout);
  const currency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pb-8 pt-28 lg:px-10 lg:pt-36">
        <div className="mx-auto max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent">DRAVON WEAR</p>
          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Choose Payment Method</h1>
          <p className="mt-3 text-sm text-accent">Select a payment option available on your phone.</p>

          <div className="mt-8 rounded-[28px] border border-white/10 bg-white/[0.03] p-6 text-center shadow-glow sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Final payable amount</p>
            <p className="mt-3 text-4xl font-semibold text-white">{currency(total)}</p>
          </div>

          <div className="mt-6 rounded-[28px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-white">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-5"><dt className="text-accent">Order ID</dt><dd className="text-right text-white">{checkout.orderId}</dd></div>
              <div className="flex justify-between gap-5"><dt className="text-accent">Product</dt><dd className="text-right text-white">{checkout.productName}</dd></div>
              <div className="flex justify-between gap-5"><dt className="text-accent">Size</dt><dd className="text-white">{checkout.selectedSize}</dd></div>
              <div className="flex justify-between gap-5"><dt className="text-accent">Quantity</dt><dd className="text-white">{checkout.quantity}</dd></div>
              <div className="flex justify-between gap-5 border-t border-white/10 pt-4 font-semibold"><dt className="text-white">Total Amount</dt><dd className="text-white">{currency(total)}</dd></div>
            </dl>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 rounded-[28px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <fieldset>
              <legend className="text-lg font-semibold text-white">Payment options</legend>
              <div className="mt-5 space-y-3">
                {paymentOptions.map((option) => {
                  const isCurrent = selectedMethod === option.value;
                  return (
                    <div key={option.value} className="relative">
                      <input
                        id={option.value}
                        name="payment-method"
                        type="radio"
                        value={option.value}
                        checked={isCurrent}
                        onChange={() => { setSelectedMethod(option.value); setError(''); setIsSelected(false); }}
                        className="peer sr-only"
                      />
                      <label
                        htmlFor={option.value}
                        className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition peer-focus-visible:ring-2 peer-focus-visible:ring-white peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#0a0a0a] ${isCurrent ? 'border-white bg-white/10' : 'border-white/15 bg-black/20 hover:border-white/35'}`}
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${isCurrent ? 'border-white bg-white' : 'border-white/40'}`} aria-hidden="true">
                          {isCurrent && <span className="h-2 w-2 rounded-full bg-black" />}
                        </span>
                        <span>
                          <span className="block font-medium text-white">{option.label}</span>
                          <span className="mt-1 block text-sm leading-5 text-accent">{option.description}</span>
                        </span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </fieldset>

            {error && <p className="mt-4 text-sm text-red-400" role="alert">{error}</p>}
            <button type="submit" className="mt-6 w-full rounded-full bg-white px-6 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-black transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Continue to Payment
            </button>
            {isSelected && <p className="mt-4 text-center text-sm text-emerald-400" role="status">Payment method selected</p>}
            <p className="mt-5 text-center text-xs leading-5 text-zinc-500">Don&apos;t have PhonePe or Google Pay? You can use WhatsApp Payment.</p>
          </form>
        </div>
      </main>
      <div className="mx-auto max-w-7xl px-6 pb-10 lg:px-10"><Footer /></div>
    </div>
  );
}
