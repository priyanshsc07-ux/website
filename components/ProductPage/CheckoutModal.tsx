'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  validateFullName,
  validateIndianMobile,
  validatePincode,
  calculateOrderPricing,
  PricingBreakdown,
} from '../../lib/validation';

export type Product = {
  id: number;
  name: string;
  category: string;
  originalPrice: number;
  discountPrice: number;
  sizes: string[];
  description: string;
  image: string;
  whatsappMessage: string;
  additionalImages?: string[];
};

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  selectedSize: string;
  quantity: number;
}

type ModalStep = 'details' | 'payment' | 'verification' | 'whatsapp_inquiry' | 'cod_success' | 'payment_submitted';

export default function CheckoutModal({
  isOpen,
  onClose,
  product,
  selectedSize,
  quantity,
}: CheckoutModalProps) {
  const [step, setStep] = useState<ModalStep>('details');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
    city: '',
    paymentMethod: 'upi' as 'upi' | 'cod' | 'whatsapp',
  });

  const [formErrors, setFormErrors] = useState<{
    name?: string;
    phone?: string;
    address?: string;
    pincode?: string;
    general?: string;
  }>({});

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  // Order & Payment state
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [utrNumber, setUtrNumber] = useState('');
  const [utrError, setUtrError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const subtotal = product.discountPrice * quantity;

  // Real-time server-aligned pricing calculation
  const pricing: PricingBreakdown = useMemo(() => {
    return calculateOrderPricing(
      subtotal,
      appliedCoupon || undefined,
      formData.paymentMethod,
      true
    );
  }, [subtotal, appliedCoupon, formData.paymentMethod]);

  const upiId = '7559421641@ybl';
  const merchantName = 'DRAVON WEAR';
  
  const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${pricing.finalTotal}&cu=INR&tn=${encodeURIComponent(`Order ${product.name} (${selectedSize} x${quantity})`)}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}&bgcolor=ffffff&color=000000&margin=2`;

  useEffect(() => {
    if (!isOpen) {
      setStep('details');
      setFormErrors({});
      setUtrNumber('');
      setUtrError(null);
      setCreatedOrder(null);
    }
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
  };

  // Coupon application with server-side validation
  const handleApplyCoupon = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const rawCode = couponInput.trim();
    if (!rawCode) {
      setCouponMessage({ text: 'Please enter a coupon code.', isError: true });
      return;
    }

    setIsValidatingCoupon(true);
    setCouponMessage(null);

    try {
      const res = await fetch('/api/orders/validate-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponCode: rawCode,
          phone: formData.phone.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.isValid) {
        setAppliedCoupon(null);
        setCouponMessage({
          text: data.error || 'Invalid coupon code.',
          isError: true,
        });
      } else {
        setAppliedCoupon(data.couponCode);
        setCouponMessage({
          text: data.message || `✓ ${data.couponCode} applied — 20% OFF`,
          isError: false,
        });
      }
    } catch {
      setCouponMessage({ text: 'Unable to validate coupon. Please try again.', isError: true });
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponMessage(null);
  };

  // Validate form fields on frontend before submission
  const validateForm = (): boolean => {
    const errors: typeof formErrors = {};

    const nameRes = validateFullName(formData.name);
    if (!nameRes.isValid) {
      errors.name = nameRes.error;
    }

    const phoneRes = validateIndianMobile(formData.phone);
    if (!phoneRes.isValid) {
      errors.phone = phoneRes.error;
    }

    if (!formData.address.trim() || formData.address.trim().length < 5) {
      errors.address = 'Please enter your complete delivery address (minimum 5 characters).';
    }

    if (formData.pincode && formData.pincode.trim() !== '') {
      const pinRes = validatePincode(formData.pincode);
      if (!pinRes.isValid) {
        errors.pincode = pinRes.error;
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Order Details to Server
  const handleProceedOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          pincode: formData.pincode,
          productId: product.id,
          size: selectedSize,
          quantity,
          couponCode: appliedCoupon || undefined,
          paymentMethod: formData.paymentMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        console.error('[CheckoutModal] Order creation failed:', data);
        const errorMsg = data.details ? `${data.error} (${data.details})` : (data.error || 'Failed to process order. Please check your details.');
        setFormErrors({ general: errorMsg });
        setIsSubmitting(false);
        return;
      }

      setCreatedOrder(data.order);

      if (formData.paymentMethod === 'cod') {
        setStep('cod_success');
      } else {
        setStep('payment');
      }
    } catch (err: any) {
      console.error('[CheckoutModal] Network/Fetch error during order submit:', err);
      setFormErrors({ general: 'Network error or server unreachable. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp Inquiry (Explicitly NOT marked as confirmed)
  const handleWhatsAppInquiry = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          pincode: formData.pincode,
          productId: product.id,
          size: selectedSize,
          quantity,
          couponCode: appliedCoupon || undefined,
          paymentMethod: 'whatsapp',
        }),
      });

      const data = await res.json();
      if (data.order) {
        setCreatedOrder(data.order);
      }
    } catch {
      // Continue opening whatsapp even if local logging failed
    } finally {
      setIsSubmitting(false);
    }

    const productUrl = window.location.href;
    const message = encodeURIComponent(
      `*DRAVON WEAR — ORDER INQUIRY (PENDING CONFIRMATION)*

• Product: ${product.name}
• Size: ${selectedSize}
• Qty: ${quantity}
• Subtotal: ₹${pricing.subtotal}
${pricing.isCouponApplied ? `• Coupon FIRST20: -₹${pricing.discountAmount}\n` : ''}• Shipping: ${pricing.isFreeShipping ? 'FREE' : `₹${pricing.shippingAmount}`}
• Total Payable: ₹${pricing.finalTotal}

*Customer Details:*
• Name: ${formData.name.trim()}
• Phone: ${formData.phone.trim()}
• Address: ${formData.address.trim()}${formData.pincode ? ` - ${formData.pincode.trim()}` : ''}

Product Link: ${productUrl}

_Please confirm stock availability and dispatch process._`
    );

    const whatsappUrl = `https://api.whatsapp.com/send?phone=917559421641&text=${message}`;
    window.open(whatsappUrl, '_blank');
    setStep('whatsapp_inquiry');
  };

  const copyUpiId = () => {
    navigator.clipboard.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Submit UTR Transaction Reference ID for verification
  const handleVerifyUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUtr = utrNumber.replace(/\D/g, '');
    if (!cleanedUtr || cleanedUtr.length < 8) {
      setUtrError('Please enter a valid 12-digit UPI / UTR Transaction Reference ID.');
      return;
    }

    setUtrError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/orders/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: createdOrder?.orderId || `DV-${Date.now()}`,
          utrNumber: cleanedUtr,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setUtrError(data.error || 'Failed to submit payment reference.');
        setIsSubmitting(false);
        return;
      }

      setStep('payment_submitted');

      // Forward payment reference note to WhatsApp dispatch desk
      const orderMessage = encodeURIComponent(
        `*DRAVON WEAR — UPI PAYMENT SUBMITTED (PENDING VERIFICATION)*

• Order ID: ${createdOrder?.orderId || 'New'}
• Product: ${product.name} (${selectedSize} x${quantity})
• Total Amount: ₹${pricing.finalTotal}
• 12-Digit UTR / Ref: ${cleanedUtr}

*Customer:*
• ${formData.name} (${formData.phone})
• ${formData.address}${formData.pincode ? ` - ${formData.pincode}` : ''}

Please verify the bank reference and confirm dispatch.`
      );
      const whatsappUrl = `https://api.whatsapp.com/send?phone=917559421641&text=${orderMessage}`;
      window.open(whatsappUrl, '_blank');
    } catch {
      setUtrError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          className="relative w-full max-w-lg rounded-[28px] border border-white/15 bg-[#0e0e0e] p-5 sm:p-7 text-white shadow-[0_24px_80px_rgba(0,0,0,0.85)] z-10 max-h-[92vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-accent">DRAVON WEAR · CHECKOUT</p>
              <h2 className="text-lg font-bold text-white">
                {step === 'details' && 'Shipping & Payment'}
                {step === 'payment' && 'Scan QR / UPI Payment'}
                {step === 'verification' && 'Enter UPI Reference (UTR)'}
                {step === 'whatsapp_inquiry' && 'Inquiry Sent (Pending Confirmation)'}
                {step === 'cod_success' && 'COD Order Placed (Pending Confirmation)'}
                {step === 'payment_submitted' && 'Payment Submitted for Verification'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/40 transition text-sm"
            >
              ✕
            </button>
          </div>

          {/* Mini Product Summary */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.02] p-3 mb-5">
            <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-black border border-white/10">
              <img src={product.image} alt={product.name} className="h-full w-full object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-white truncate">{product.name}</h4>
              <p className="text-xs text-zinc-400">Size: <span className="text-white font-medium">{selectedSize}</span> • Qty: <span className="text-white font-medium">{quantity}</span></p>
              <p className="text-xs text-zinc-400 mt-0.5">₹{product.discountPrice.toLocaleString()} each</p>
            </div>
          </div>

          {/* STEP 1: Details, Coupon & Payment Mode */}
          {step === 'details' && (
            <form onSubmit={handleProceedOrder} className="space-y-4">
              {formErrors.general && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-300">
                  {formErrors.general}
                </div>
              )}

              {/* Full Name */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-medium uppercase tracking-wider text-zinc-300">
                    Full Name <span className="text-red-400">*</span>
                  </label>
                  <span className="text-[10px] text-zinc-500">First & Last Name</span>
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Rahul Sharma"
                  className={`w-full rounded-xl border ${formErrors.name ? 'border-red-500 bg-red-950/10' : 'border-white/15 bg-black/60'} px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/50 transition`}
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-red-400">{formErrors.name}</p>
                )}
              </div>

              {/* Mobile Number & Pincode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-medium uppercase tracking-wider text-zinc-300">
                      Mobile Number <span className="text-red-400">*</span>
                    </label>
                    <span className="text-[10px] text-zinc-500">10 Digits</span>
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. 9876543210"
                    maxLength={13}
                    className={`w-full rounded-xl border ${formErrors.phone ? 'border-red-500 bg-red-950/10' : 'border-white/15 bg-black/60'} px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/50 transition`}
                  />
                  {formErrors.phone && (
                    <p className="mt-1 text-xs text-red-400">{formErrors.phone}</p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-medium uppercase tracking-wider text-zinc-300">
                      Pincode <span className="text-zinc-500 font-normal lowercase">(optional)</span>
                    </label>
                    <span className="text-[10px] text-zinc-500">6 Digits</span>
                  </div>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    placeholder="e.g. 110001"
                    maxLength={6}
                    className={`w-full rounded-xl border ${formErrors.pincode ? 'border-red-500 bg-red-950/10' : 'border-white/15 bg-black/60'} px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/50 transition`}
                  />
                  {formErrors.pincode && (
                    <p className="mt-1 text-xs text-red-400">{formErrors.pincode}</p>
                  )}
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-300 mb-1">
                  Complete Delivery Address <span className="text-red-400">*</span>
                </label>
                <textarea
                  name="address"
                  rows={2}
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="House/Flat No., Building, Street, Area, City"
                  className={`w-full rounded-xl border ${formErrors.address ? 'border-red-500 bg-red-950/10' : 'border-white/15 bg-black/60'} px-3.5 py-2 text-sm text-white outline-none focus:border-white/50 transition`}
                />
                {formErrors.address && (
                  <p className="mt-1 text-xs text-red-400">{formErrors.address}</p>
                )}
              </div>

              {/* COUPON CODE FIELD */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Have a Coupon Code?
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-950/40 border border-emerald-500/40 p-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400 font-bold text-xs tracking-wider uppercase">✓ {appliedCoupon}</span>
                      <span className="text-xs text-emerald-300">(-20% OFF Applied)</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-xs font-semibold text-zinc-400 hover:text-red-400 transition underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                      placeholder="Enter FIRST20"
                      className="flex-1 rounded-xl border border-white/15 bg-black/60 px-3.5 py-2 text-xs font-mono uppercase tracking-wider text-white outline-none focus:border-white/40"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isValidatingCoupon}
                      className="rounded-xl bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/25 transition disabled:opacity-50"
                    >
                      {isValidatingCoupon ? 'Checking...' : 'Apply'}
                    </button>
                  </div>
                )}
                {couponMessage && (
                  <p className={`text-xs ${couponMessage.isError ? 'text-red-400' : 'text-emerald-400'}`}>
                    {couponMessage.text}
                  </p>
                )}
              </div>

              {/* PAYMENT METHOD SELECTION */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, paymentMethod: 'upi' }))}
                    className={`flex flex-col items-start p-3 rounded-xl border transition text-left ${
                      formData.paymentMethod === 'upi'
                        ? 'border-white bg-white/10 ring-1 ring-white/30'
                        : 'border-white/10 bg-black/40 text-zinc-400 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-bold text-white">Prepaid · UPI / QR</span>
                    <span className="text-[11px] text-emerald-400 mt-0.5">₹0 Extra (Recommended)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, paymentMethod: 'cod' }))}
                    className={`flex flex-col items-start p-3 rounded-xl border transition text-left ${
                      formData.paymentMethod === 'cod'
                        ? 'border-white bg-white/10 ring-1 ring-white/30'
                        : 'border-white/10 bg-black/40 text-zinc-400 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-bold text-white">Cash on Delivery (COD)</span>
                    <span className="text-[11px] text-amber-400 mt-0.5">+₹10 COD Handling</span>
                  </button>
                </div>
              </div>

              {/* TRANSPARENT PRICE BREAKDOWN */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Product Subtotal</span>
                  <span className="text-white">₹{pricing.subtotal.toLocaleString()}</span>
                </div>

                {pricing.isCouponApplied && (
                  <div className="flex justify-between text-emerald-400">
                    <span>FIRST20 (20% OFF)</span>
                    <span>-₹{pricing.discountAmount.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between text-zinc-400">
                  <span>
                    Shipping {pricing.isFreeShipping ? '(Orders ₹1000+)' : '(Orders under ₹1000)'}
                  </span>
                  <span className={pricing.isFreeShipping ? 'text-emerald-400 font-semibold' : 'text-white'}>
                    {pricing.isFreeShipping ? 'FREE' : `₹${pricing.shippingAmount}`}
                  </span>
                </div>

                {formData.paymentMethod === 'cod' && (
                  <div className="flex justify-between text-amber-400">
                    <span>COD Handling Charge</span>
                    <span>+₹{pricing.codCharge}</span>
                  </div>
                )}

                <div className="border-t border-white/10 pt-2 flex justify-between items-baseline text-sm font-bold text-white">
                  <span>Final Order Total</span>
                  <span className="text-base text-white font-mono">₹{pricing.finalTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full bg-white py-3.5 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-white/90 disabled:opacity-50 shadow-lg"
                >
                  {isSubmitting ? 'Validating...' : formData.paymentMethod === 'cod' ? `Place COD Order (₹${pricing.finalTotal.toLocaleString()})` : `Proceed to Pay (₹${pricing.finalTotal.toLocaleString()})`}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppInquiry}
                  disabled={isSubmitting}
                  className="w-full rounded-full border border-emerald-500/30 bg-emerald-950/20 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400 transition hover:bg-emerald-950/40 flex items-center justify-center gap-2"
                >
                  <span>Send Order Inquiry via WhatsApp (Pending Verification)</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: UPI / QR Payment */}
          {step === 'payment' && (
            <div className="space-y-5 text-center">
              <div className="mx-auto max-w-[200px] rounded-2xl bg-white p-2.5 shadow-xl border border-white/20">
                <img
                  src={qrCodeUrl}
                  alt="Scan to Pay UPI QR"
                  className="w-full h-auto aspect-square object-contain"
                />
                <p className="text-[10px] font-bold text-black uppercase tracking-wider mt-1">
                  Scan to Pay ₹{pricing.finalTotal.toLocaleString()}
                </p>
              </div>

              {/* UPI ID & Amount */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Payable Total:</span>
                  <span className="text-sm font-bold text-white font-mono">₹{pricing.finalTotal.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">UPI ID</p>
                    <p className="text-xs font-mono text-zinc-200">{upiId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={copyUpiId}
                    className="rounded-lg border border-white/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider hover:bg-white/10 transition text-zinc-200"
                  >
                    {copiedUpi ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Direct UPI Intent Buttons */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  Or Pay via UPI Apps on Mobile
                </p>
                <div className="grid grid-cols-4 gap-2">
                  <a
                    href={upiUrl}
                    className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-white/15 bg-white/[0.02] p-2 hover:bg-white/10 transition"
                  >
                    <span className="text-xs font-bold text-purple-400">PhonePe</span>
                  </a>
                  <a
                    href={upiUrl}
                    className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-white/15 bg-white/[0.02] p-2 hover:bg-white/10 transition"
                  >
                    <span className="text-xs font-bold text-blue-400">GPay</span>
                  </a>
                  <a
                    href={upiUrl}
                    className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-white/15 bg-white/[0.02] p-2 hover:bg-white/10 transition"
                  >
                    <span className="text-xs font-bold text-sky-400">Paytm</span>
                  </a>
                  <a
                    href={upiUrl}
                    className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-white/15 bg-white/[0.02] p-2 hover:bg-white/10 transition"
                  >
                    <span className="text-xs font-bold text-orange-400">BHIM</span>
                  </a>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => setStep('verification')}
                  className="w-full rounded-full bg-emerald-500 py-3.5 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                >
                  ✓ I Have Paid (Enter Reference / UTR)
                </button>

                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="w-full text-xs uppercase tracking-wider text-zinc-400 hover:text-white transition py-1"
                >
                  ← Edit Order Details
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: UTR Verification */}
          {step === 'verification' && (
            <form onSubmit={handleVerifyUtr} className="space-y-4">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-3.5 text-center">
                <p className="text-xs font-medium text-emerald-400">Payment Reference Required</p>
                <p className="text-[11px] text-zinc-300 mt-1">
                  Please enter the 12-digit UPI / UTR Reference ID from your payment app for verification.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-300 mb-1">
                  12-Digit UTR / Transaction ID <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => {
                    setUtrNumber(e.target.value);
                    setUtrError(null);
                  }}
                  placeholder="e.g. 427819283746"
                  maxLength={16}
                  className="w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white font-mono outline-none focus:border-emerald-400"
                />
                {utrError && <p className="mt-1 text-xs text-red-400">{utrError}</p>}
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full bg-white py-3.5 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-white/90 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting Reference...' : 'Submit Payment for Verification'}
                </button>

                <button
                  type="button"
                  onClick={() => setStep('payment')}
                  className="w-full text-xs uppercase tracking-wider text-zinc-400 hover:text-white transition py-1"
                >
                  ← Back to QR Code
                </button>
              </div>
            </form>
          )}

          {/* STATE: Payment Reference Submitted (Pending Verification) */}
          {step === 'payment_submitted' && (
            <div className="space-y-4 text-center py-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs text-amber-300">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>Status: PAYMENT SUBMITTED (PENDING VERIFICATION)</span>
                </div>
                <h3 className="text-xl font-bold text-white">Payment Reference Received</h3>
                <p className="text-xs text-zinc-300 max-w-sm mx-auto">
                  Thank you, <span className="text-white font-semibold">{formData.name}</span>. Your UTR <span className="font-mono text-zinc-200">{utrNumber}</span> has been logged for Order <span className="font-mono text-zinc-200">{createdOrder?.orderId}</span>.
                </p>
                <p className="text-[11px] text-zinc-400">
                  Our team is verifying the bank settlement. Dispatch confirmation will be shared upon bank confirmation.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full bg-white py-3 text-xs font-bold uppercase tracking-[0.16em] text-black transition hover:bg-white/90"
              >
                Done / Return to Shop
              </button>
            </div>
          )}

          {/* STATE: COD Placed (Pending Dispatch Confirmation) */}
          {step === 'cod_success' && (
            <div className="space-y-4 text-center py-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-1 text-xs text-blue-300">
                  <span>Status: COD ORDER LOGGED (PENDING CONFIRMATION)</span>
                </div>
                <h3 className="text-xl font-bold text-white">COD Order Request Received</h3>
                <p className="text-xs text-zinc-300 max-w-sm mx-auto">
                  Thank you, <span className="text-white font-semibold">{formData.name}</span>. Your Cash on Delivery order for <span className="text-white">{product.name} ({selectedSize})</span> has been received.
                </p>
                <p className="text-[11px] text-zinc-400">
                  Pay ₹{pricing.finalTotal.toLocaleString()} in cash to the courier partner upon delivery.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full bg-white py-3 text-xs font-bold uppercase tracking-[0.16em] text-black transition hover:bg-white/90"
              >
                Done / Return to Shop
              </button>
            </div>
          )}

          {/* STATE: WhatsApp Inquiry Sent (Explicitly PENDING) */}
          {step === 'whatsapp_inquiry' && (
            <div className="space-y-4 text-center py-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <svg className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.77 14.07c-.24.67-1.4 1.24-1.93 1.29-.49.05-.98.08-3.18-.83-2.62-1.08-4.31-3.74-4.44-3.92-.13-.17-1.06-1.41-1.06-2.69 0-1.28.67-1.91.91-2.17.24-.26.52-.33.7-.33.18 0 .36 0 .52.01.17.01.39-.06.61.47.23.55.78 1.91.85 2.05.07.14.12.3.02.49-.09.19-.14.3-.28.47-.14.16-.3.37-.43.49-.14.14-.29.29-.12.58.17.28.74 1.22 1.59 1.98 1.09.98 2.01 1.28 2.3 1.42.29.14.46.12.63-.08.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.14.26.09 1.66.78 1.95.92.29.14.48.22.55.34.07.12.07.7-.17 1.37z" />
                </svg>
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs text-amber-300">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span>Status: ORDER INQUIRY (PENDING CONFIRMATION)</span>
                </div>
                <h3 className="text-xl font-bold text-white">WhatsApp Inquiry Opened</h3>
                <p className="text-xs text-zinc-300 max-w-sm mx-auto">
                  Your order details have been forwarded to our WhatsApp sales channel.
                </p>
                <p className="text-[11px] text-zinc-400">
                  Note: Sending a WhatsApp message does not confirm the order. Our team will verify your details and share the final confirmation on WhatsApp.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full bg-white py-3 text-xs font-bold uppercase tracking-[0.16em] text-black transition hover:bg-white/90"
              >
                Back to Store
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
