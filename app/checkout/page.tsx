'use client';

import { ChangeEvent, FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import {
  CHECKOUT_STORAGE_KEY,
  CheckoutData,
  CustomerInformation,
  emptyCustomerInformation,
  isValidCheckoutData,
  calculateCheckoutTotals,
} from '@/lib/checkout';
import {
  findMaharashtraLocationsByPincode,
  getCheckoutPostalAreas,
  MaharashtraPostalLocation,
  searchMaharashtraPostalLocations,
} from '@/lib/maharashtra-postal';

const fieldLabels: Record<keyof CustomerInformation, string> = {
  fullName: 'Full Name',
  mobileNumber: 'Mobile Number',
  fullAddress: 'Full Address',
  pincode: 'Pincode',
  city: 'City',
  state: 'State',
  postalArea: 'Postal area / Post Office',
  district: 'District',
};

export default function CheckoutPage() {
  const router = useRouter();
  const [checkout, setCheckout] = useState<CheckoutData | null>(null);
  const [customer, setCustomer] = useState<CustomerInformation>(emptyCustomerInformation);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerInformation, string>>>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPrepared, setIsPrepared] = useState(false);
  const [pincodeStatus, setPincodeStatus] = useState<'idle' | 'single' | 'multiple' | 'not-found'>('idle');
  const [pincodeMessage, setPincodeMessage] = useState('');
  const [pincodeMatches, setPincodeMatches] = useState<MaharashtraPostalLocation[]>([]);
  const [postalAreaOptions, setPostalAreaOptions] = useState<string[]>([]);
  const [locationQuery, setLocationQuery] = useState('');
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);
  const [activeLocationIndex, setActiveLocationIndex] = useState(-1);
  const customerRef = useRef(customer);
  const checkoutRef = useRef<CheckoutData | null>(checkout);

  useEffect(() => {
    customerRef.current = customer;
  }, [customer]);

  useEffect(() => {
    checkoutRef.current = checkout;
  }, [checkout]);

  useEffect(() => {
    try {
      const storedCheckout = window.sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
      if (storedCheckout) {
        const parsedCheckout: unknown = JSON.parse(storedCheckout);
        if (isValidCheckoutData(parsedCheckout)) {
          setCheckout(parsedCheckout);
          checkoutRef.current = parsedCheckout;
          setCustomer({ ...emptyCustomerInformation, ...parsedCheckout.customer });
          setLocationQuery(parsedCheckout.customer?.postalArea || parsedCheckout.customer?.city || '');
          setIsPrepared(Boolean(parsedCheckout.paymentPrepared));
        }
      }
    } catch {
      window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const saveCustomer = useCallback((updatedCustomer: CustomerInformation) => {
    customerRef.current = updatedCustomer;
    setCustomer(updatedCustomer);
    if (checkoutRef.current) {
      const updatedCheckout = { ...checkoutRef.current, customer: updatedCustomer, paymentPrepared: false };
      checkoutRef.current = updatedCheckout;
      setCheckout(updatedCheckout);
      setIsPrepared(false);
      window.sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(updatedCheckout));
    }
  }, []);

  const updateCustomer = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const field = name as keyof CustomerInformation;
    const updatedCustomer = { ...customer, [field]: value };
    saveCustomer(updatedCustomer);
    setErrors((current) => ({ ...current, [field]: undefined }));

  };

  const handlePincodeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const pincode = event.target.value.replace(/\D/g, '').slice(0, 6);
    const updatedCustomer = { ...customer, pincode, postalArea: '', city: '', district: '', state: '' };
    const matches = /^\d{6}$/.test(pincode) ? findMaharashtraLocationsByPincode(pincode) : [];
    saveCustomer(updatedCustomer);
    setLocationQuery('');
    setPincodeMatches(matches);
    setPostalAreaOptions([]);
    setLocationMenuOpen(false);
    setActiveLocationIndex(-1);
    setErrors((current) => ({ ...current, pincode: undefined, postalArea: undefined, city: undefined, district: undefined, state: undefined }));
    if (!/^\d{6}$/.test(pincode)) {
      setPincodeStatus('idle');
      setPincodeMessage('');
    } else if (!matches.length) {
      setPincodeStatus('not-found');
      setPincodeMessage("We couldn't find this pincode. Please check your pincode.");
    } else {
      selectPostalLocation(matches[0]);
    }
  };

  const selectPostalLocation = (location: MaharashtraPostalLocation) => {
    const checkoutPostalAreas = getCheckoutPostalAreas(location);
    saveCustomer({
      ...customerRef.current,
      pincode: location.pincode,
      postalArea: checkoutPostalAreas[0] ?? '',
      city: location.city,
      district: location.district,
      state: 'Maharashtra',
    });
    setLocationQuery(location.city);
    setPincodeMatches([]);
    setPostalAreaOptions(checkoutPostalAreas);
    setPincodeStatus('single');
    setPincodeMessage(checkoutPostalAreas.length > 1 ? `${checkoutPostalAreas.length} relevant postal areas found. Select one if needed.` : 'Postal location selected.');
    setErrors((current) => ({ ...current, pincode: undefined, postalArea: undefined, city: undefined, district: undefined, state: undefined }));
    setLocationMenuOpen(false);
    setActiveLocationIndex(-1);
  };

  const locationResults = searchMaharashtraPostalLocations(locationQuery);

  const handleLocationChange = (event: ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setLocationQuery(query);
    setLocationMenuOpen(true);
    setActiveLocationIndex(-1);
    setPincodeMatches([]);
    setPostalAreaOptions([]);
    setPincodeStatus('idle');
    setPincodeMessage('');
    saveCustomer({ ...customerRef.current, pincode: '', postalArea: '', city: '', district: '', state: '' });
    setErrors((current) => ({ ...current, pincode: undefined, postalArea: undefined, city: undefined, district: undefined, state: undefined }));
  };

  const selectPostalArea = (event: ChangeEvent<HTMLSelectElement>) => {
    const postalArea = event.target.value;
    saveCustomer({ ...customerRef.current, postalArea });
    setErrors((current) => ({ ...current, postalArea: undefined }));
  };

  const handleLocationKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setLocationMenuOpen(true);
      if (locationResults.length) setActiveLocationIndex((index) => Math.min(index + 1, locationResults.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (locationResults.length) setActiveLocationIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && locationMenuOpen && activeLocationIndex >= 0) {
      event.preventDefault();
      const selectedLocation = locationResults[activeLocationIndex];
      if (selectedLocation) selectPostalLocation(selectedLocation);
    } else if (event.key === 'Escape') {
      setLocationMenuOpen(false);
    }
  };

  const handleContinueToPayment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof CustomerInformation, string>> = {};

    (Object.keys(customer) as Array<keyof CustomerInformation>).forEach((field) => {
      if (!customer[field].trim()) nextErrors[field] = `${fieldLabels[field]} is required.`;
    });

    if (customer.mobileNumber.trim() && !/^[6-9]\d{9}$/.test(customer.mobileNumber.trim())) {
      nextErrors.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (customer.pincode.trim() && !/^\d{6}$/.test(customer.pincode.trim())) {
      nextErrors.pincode = 'Enter a valid 6-digit pincode.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !checkout) return;

    const preparedCheckout = { ...checkout, customer, paymentPrepared: true };
    window.sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(preparedCheckout));
    setCheckout(preparedCheckout);
    setIsPrepared(true);
    router.push('/checkout/payment');
  };

  if (!isLoaded) return <div className="min-h-screen bg-surface" />;

  if (!checkout) {
    return (
      <div className="min-h-screen bg-surface text-ink">
        <Navbar />
        <main className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-6 py-32 lg:px-10">
          <div className="w-full max-w-lg rounded-[28px] border border-white/10 bg-white/[0.03] p-8 text-center shadow-glow sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">DRAVON WEAR</p>
            <h1 className="mt-4 text-3xl font-semibold text-white">No checkout item found</h1>
            <p className="mt-3 text-sm leading-6 text-accent">Choose a product and continue to checkout when you are ready.</p>
            <Link href="/#shop" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-black transition hover:bg-white/90">
              Back to Shop
            </Link>
          </div>
        </main>
        <div className="mx-auto max-w-7xl px-6 pb-10 lg:px-10"><Footer /></div>
      </div>
    );
  }

  const { subtotal, shipping, total } = calculateCheckoutTotals(checkout);
  const currency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 pb-8 pt-28 lg:px-10 lg:pt-36">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent">DRAVON WEAR</p>
          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-accent">Order ID: {checkout.orderId}</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <form onSubmit={handleContinueToPayment} className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6 shadow-glow sm:p-8">
            <h2 className="text-xl font-semibold text-white">Customer information</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {(['fullName', 'mobileNumber', 'fullAddress'] as Array<keyof CustomerInformation>).map((field) => (
                <div key={field} className={field === 'fullAddress' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={field} className="mb-2 block text-sm font-medium text-zinc-200">{fieldLabels[field]}</label>
                  {field === 'fullAddress' ? (
                    <textarea id={field} name={field} value={customer[field]} onChange={updateCustomer} rows={4} className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/40" />
                  ) : (
                    <input id={field} name={field} value={customer[field]} onChange={updateCustomer} inputMode={field === 'mobileNumber' || field === 'pincode' ? 'numeric' : undefined} className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/40" />
                  )}
                  {errors[field] && <p className="mt-2 text-xs text-red-400">{errors[field]}</p>}
                </div>
              ))}
              <div className="relative">
                <label htmlFor="pincode" className="mb-2 block text-sm font-medium text-zinc-200">Pincode</label>
                <input
                  id="pincode"
                  name="pincode"
                  value={customer.pincode}
                  onChange={handlePincodeChange}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  aria-describedby="pincode-status"
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/40 focus-visible:ring-2 focus-visible:ring-white/70"
                />
                {pincodeStatus !== 'idle' && <p id="pincode-status" className={`mt-2 text-xs ${pincodeStatus === 'not-found' ? 'text-amber-300' : 'text-zinc-500'}`} aria-live="polite">{pincodeMessage}</p>}
                {errors.pincode && <p className="mt-2 text-xs text-red-400">{errors.pincode}</p>}
                {pincodeMatches.length > 1 && (
                  <div role="listbox" aria-label="Postal locations for this pincode" className="absolute z-30 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-white/15 bg-[#121212] p-1 shadow-glow">
                    {pincodeMatches.map((location) => (
                      <button key={location.pincode} type="button" role="option" onClick={() => selectPostalLocation(location)} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-zinc-300 transition hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                        <span className="block text-white">{location.city}</span>
                        <span className="text-xs text-zinc-500">{location.district} · {location.pincode} · {location.postalArea.length} postal area{location.postalArea.length === 1 ? '' : 's'}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="relative">
                <label htmlFor="postal-location" className="mb-2 block text-sm font-medium text-zinc-200">City / Postal Location</label>
                <input
                  id="postal-location"
                  name="postal-location"
                  role="combobox"
                  value={locationQuery}
                  onChange={handleLocationChange}
                  onFocus={() => setLocationMenuOpen(true)}
                  onBlur={() => window.setTimeout(() => setLocationMenuOpen(false), 150)}
                  onKeyDown={handleLocationKeyDown}
                  aria-autocomplete="list"
                  aria-expanded={locationMenuOpen}
                  aria-controls="postal-location-options"
                  aria-activedescendant={activeLocationIndex >= 0 ? `postal-location-option-${activeLocationIndex}` : undefined}
                  autoComplete="address-level2"
                  placeholder="Search post office, area, district or pincode"
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/40 focus-visible:ring-2 focus-visible:ring-white/70"
                />
                {locationMenuOpen && locationQuery && (
                  <div id="postal-location-options" role="listbox" className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-white/15 bg-[#121212] p-1 shadow-glow">
                    {locationResults.length ? locationResults.map((location, index) => (
                      <button
                        key={location.pincode}
                        id={`postal-location-option-${index}`}
                        type="button"
                        role="option"
                        aria-selected={activeLocationIndex === index}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectPostalLocation(location)}
                        className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${activeLocationIndex === index ? 'bg-white/10 text-white' : 'text-zinc-300 hover:bg-white/5'}`}
                      >
                        <span className="block text-white">{location.city}</span>
                        <span className="text-xs text-zinc-500">{location.district} · {location.pincode} · {location.postalArea.length} postal area{location.postalArea.length === 1 ? '' : 's'}</span>
                      </button>
                    )) : <p className="px-3 py-2 text-sm text-zinc-500">No matching Maharashtra postal location found.</p>}
                  </div>
                )}
                {errors.postalArea && <p className="mt-2 text-xs text-red-400">{errors.postalArea}</p>}
              </div>
              <div>
                <label htmlFor="postal-area" className="mb-2 block text-sm font-medium text-zinc-200">Postal Area / Post Office</label>
                {postalAreaOptions.length > 1 ? (
                  <select id="postal-area" value={customer.postalArea} onChange={selectPostalArea} className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-white/40">
                    {postalAreaOptions.map((postalArea) => <option key={postalArea} value={postalArea}>{postalArea}</option>)}
                  </select>
                ) : (
                  <input id="postal-area" value={customer.postalArea} readOnly aria-readonly="true" className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-zinc-300 outline-none" />
                )}
                {errors.city && <p className="mt-2 text-xs text-red-400">{errors.city}</p>}
              </div>
              <div>
                <label htmlFor="district" className="mb-2 block text-sm font-medium text-zinc-200">District</label>
                <input id="district" value={customer.district} readOnly aria-readonly="true" className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-zinc-300 outline-none" />
                {errors.district && <p className="mt-2 text-xs text-red-400">{errors.district}</p>}
              </div>
              <div>
                <label htmlFor="state" className="mb-2 block text-sm font-medium text-zinc-200">State</label>
                <input
                  id="state"
                  name="state"
                  value={customer.state}
                  readOnly
                  aria-readonly="true"
                  autoComplete="address-level1"
                  placeholder="Set automatically from postal location"
                  className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-zinc-300 outline-none placeholder:text-zinc-600"
                />
                <p className="mt-2 text-xs text-zinc-500">State is set automatically from the selected Maharashtra postal record.</p>
                {errors.state && <p className="mt-2 text-xs text-red-400">{errors.state}</p>}
              </div>
            </div>
            <button type="submit" className="mt-8 w-full rounded-full bg-white px-6 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-black transition hover:bg-white/90">
              Continue to Payment
            </button>
            {isPrepared && <p className="mt-4 text-center text-sm text-emerald-400">Checkout details are prepared for the next payment step.</p>}
          </form>

          <aside className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6 lg:sticky lg:top-28 sm:p-8">
            <h2 className="text-xl font-semibold text-white">Order summary</h2>
            <div className="mt-6 border-b border-white/10 pb-6">
              <p className="font-medium text-white">{checkout.productName}</p>
              <p className="mt-2 text-sm text-accent">Size: {checkout.selectedSize} &middot; Quantity: {checkout.quantity}</p>
              <p className="mt-3 text-lg font-semibold text-white">{currency(checkout.productPrice)}</p>
            </div>
            <dl className="space-y-4 py-6 text-sm">
              <div className="flex justify-between gap-4 text-accent"><dt>Subtotal</dt><dd className="text-white">{currency(subtotal)}</dd></div>
              <div className="flex justify-between gap-4 text-accent"><dt>Shipping</dt><dd className="text-white">{shipping === 0 ? 'FREE' : currency(shipping)}</dd></div>
              <p className="text-xs leading-5 text-zinc-500">₹100 shipping applies below ₹1,000. Shipping is free on orders of ₹1,000 or more.</p>
              <div className="flex justify-between gap-4 border-t border-white/10 pt-5 text-base font-semibold"><dt className="text-white">Final total</dt><dd className="text-white">{currency(total)}</dd></div>
            </dl>
          </aside>
        </div>
      </main>
      <div className="mx-auto max-w-7xl px-6 pb-10 lg:px-10"><Footer /></div>
    </div>
  );
}
