'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import {
  calculateCheckoutTotals,
  CHECKOUT_STORAGE_KEY,
  CheckoutData,
  hasCompleteCustomerInformation,
  isValidCheckoutData,
} from '@/lib/checkout';

const UPI_ID = '7559421641@ybl';
const STORE_NAME = 'DravonWear';
const WHATSAPP_NUMBER = '917559421641';

export default function PaymentPage() {
  const [checkout, setCheckout] = useState<CheckoutData | null>(null);
  const [utrNumber, setUtrNumber] = useState('');
  const [error, setError] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedCheckout = window.sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
      if (!storedCheckout) return;

      const parsedCheckout: unknown = JSON.parse(storedCheckout);
      if (
        isValidCheckoutData(parsedCheckout) &&
        parsedCheckout.paymentPrepared &&
        hasCompleteCustomerInformation(parsedCheckout.customer)
      ) {
        setCheckout(parsedCheckout);
      }
    } catch {
      window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const total = checkout ? calculateCheckoutTotals(checkout).total : 0;
  const isValidUtr = /^\d{12}$/.test(utrNumber);
  const upiUrl = useMemo(
    () => `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(STORE_NAME)}&am=${total.toFixed(2)}&cu=INR`,
    [total]
  );
  const qrCodeUrl = useMemo(
    () => `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUrl)}`,
    [upiUrl]
  );

  const handleSendUtrOnWhatsApp = () => {
    if (!checkout) return;
    if (!isValidUtr) {
      setError('Please enter a valid 12-digit UTR / Transaction Reference Number.');
      return;
    }

    const message = [
      'Hello DravonWear, I have completed my payment.',
      '',
      `Order ID: ${checkout.orderId}`,
      `Product: ${checkout.productName}`,
      `Size: ${checkout.selectedSize}`,
      `Quantity: ${checkout.quantity}`,
      `Amount: ₹${total.toFixed(2)}`,
      `UTR Number: ${utrNumber}`,
      '',
      'Please verify my payment.',
    ].join('\n');

    window.location.assign(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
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
            <Link href="/checkout" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-black transition hover:bg-white/90">Back to Checkout</Link>
          </div>
        </main>
        <div className="mx-auto max-w-7xl px-6 pb-10 lg:px-10"><Footer /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pb-10 pt-28 lg:px-10 lg:pt-36">
        <div className="mx-auto max-w-md">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-accent">DRAVON WEAR PAYMENT</p>
          <h1 className="mt-3 text-center text-3xl font-semibold text-white">Complete Your Payment</h1>

          <section className="mt-8 overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.04] shadow-glow">
            <div className="border-b border-white/10 p-6">
              <div className="flex items-start justify-between gap-5">
                <div><p className="text-sm text-accent">Order ID</p><p className="mt-1 text-sm font-medium text-white">{checkout.orderId}</p></div>
                <div className="text-right"><p className="text-sm text-accent">Payable amount</p><p className="mt-1 text-2xl font-bold text-white">₹{total.toFixed(2)}</p></div>
              </div>
              <p className="mt-5 text-sm text-zinc-300">{checkout.productName} · Size {checkout.selectedSize} · Qty {checkout.quantity}</p>
            </div>

            <div className="p-6">
              <div className="rounded-2xl bg-white p-4">
                <img src={qrCodeUrl} alt="UPI payment QR code" width={220} height={220} className="mx-auto h-[220px] w-[220px]" />
              </div>
              <p className="mt-4 text-center text-sm text-accent">Desktop par QR scan karein, mobile par UPI app se pay karein.</p>
              <a href={upiUrl} className="mt-5 flex w-full items-center justify-center rounded-full bg-white px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-black transition hover:bg-white/90">Pay via UPI App</a>

              <div className="my-7 border-t border-white/10" />
              <label htmlFor="utr-number" className="block text-sm font-semibold text-white">Enter 12-Digit UTR / Transaction ID</label>
              <p className="mt-1 text-xs leading-5 text-zinc-500">Payment ke baad apna 12-digit UTR number enter karein.</p>
              <input
                id="utr-number"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={12}
                value={utrNumber}
                onChange={(event) => { setUtrNumber(event.target.value.replace(/\D/g, '').slice(0, 12)); setError(''); }}
                placeholder="Enter 12-digit UTR number"
                className="mt-3 w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-center text-base tracking-[0.16em] text-white outline-none transition placeholder:text-left placeholder:tracking-normal placeholder:text-zinc-600 focus:border-white/50"
              />
              {error && <p className="mt-3 text-sm text-red-400" role="alert">{error}</p>}
              <button type="button" onClick={handleSendUtrOnWhatsApp} disabled={!isValidUtr} className="mt-5 w-full rounded-full bg-emerald-500 px-6 py-4 text-sm font-semibold uppercase tracking-[0.1em] text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50">I Have Paid & Send UTR on WhatsApp</button>
              <p className="mt-4 text-center text-xs leading-5 text-zinc-500">Aapka UTR WhatsApp par bheja jayega. Payment verification manually ki jayegi.</p>
            </div>
          </section>
        </div>
      </main>
      <div className="mx-auto max-w-7xl px-6 pb-10 lg:px-10"><Footer /></div>
    </div>
  );
}
