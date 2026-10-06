/**
 * Shared validation and pricing calculation logic for DRAVON WEAR
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  normalizedValue?: string;
}

/**
 * Normalizes and validates a 10-digit Indian mobile number.
 */
export function validateIndianMobile(rawPhone: string): ValidationResult {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return { isValid: false, error: 'Please enter a valid 10-digit mobile number.' };
  }

  // Remove whitespace, hyphens, parentheses
  let cleaned = rawPhone.replace(/[\s\-()]/g, '');

  // Handle +91, 91, or leading 0 prefix
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }

  // Check if exactly 10 digits
  if (!/^\d{10}$/.test(cleaned)) {
    return { isValid: false, error: 'Please enter a valid 10-digit mobile number.' };
  }

  // Must start with valid Indian mobile prefix 6, 7, 8, or 9
  if (!/^[6-9]/.test(cleaned)) {
    return { isValid: false, error: 'Please enter a valid 10-digit Indian mobile number.' };
  }

  // Reject all repeating numbers like 0000000000, 1111111111, 9999999999
  if (/^(\d)\1{9}$/.test(cleaned)) {
    return { isValid: false, error: 'Please enter a valid 10-digit mobile number.' };
  }

  return { isValid: true, normalizedValue: cleaned };
}

/**
 * Validates full name: requires at least first name and last name.
 */
export function validateFullName(rawName: string): ValidationResult {
  if (!rawName || typeof rawName !== 'string') {
    return { isValid: false, error: 'Please enter your full name.' };
  }

  const trimmed = rawName.trim();

  // Disallow purely digits, special characters, or single characters
  if (/^[\d@#$%^&*()_+=!~`<>?/\\|{}[\]:;,"'\-]+$/.test(trimmed)) {
    return { isValid: false, error: 'Please enter your full name.' };
  }

  // Check for at least 2 words (First name and Last name)
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length < 2) {
    return { isValid: false, error: 'Please enter your full name (First and Last name).' };
  }

  // Each word must have at least 2 alphabetic characters and not be numeric
  const hasValidWords = parts.every((part) => /^[A-Za-z.]{2,}$/.test(part));
  if (!hasValidWords) {
    return { isValid: false, error: 'Please enter a valid full name.' };
  }

  // Common placeholder names
  const lower = trimmed.toLowerCase();
  if (['test user', 'dummy name', 'first last', 'john doe', 'sample name'].includes(lower)) {
    return { isValid: false, error: 'Please enter your real full name.' };
  }

  return { isValid: true, normalizedValue: trimmed };
}

/**
 * Validates Indian pincode: strictly optional.
 * If empty: valid.
 * If provided: must be exactly 6 digits starting with 1-9.
 */
export function validatePincode(rawPincode?: string): ValidationResult {
  if (!rawPincode || rawPincode.trim() === '') {
    return { isValid: true, normalizedValue: '' };
  }

  const trimmed = rawPincode.trim();

  // Exactly 6 digits starting with 1-9
  if (!/^[1-9][0-9]{5}$/.test(trimmed)) {
    return { isValid: false, error: 'Please enter a valid 6-digit pincode or leave it empty.' };
  }

  return { isValid: true, normalizedValue: trimmed };
}

/**
 * Server-side pricing calculation formula:
 * 1. Product Subtotal
 * 2. FIRST20 Discount (-20% of subtotal) if valid first-order coupon
 * 3. Discounted Subtotal
 * 4. Shipping: ₹50 if subtotal < ₹1000, FREE (₹0) if subtotal >= ₹1000
 * 5. COD Charge: ₹10 if paymentMethod === 'cod', else ₹0
 * 6. Final Total = Subtotal - Discount + Shipping + COD Charge
 */
export interface PricingBreakdown {
  subtotal: number;
  couponCode: string;
  discountAmount: number;
  isCouponApplied: boolean;
  couponError?: string;
  discountedSubtotal: number;
  shippingAmount: number;
  isFreeShipping: boolean;
  codCharge: number;
  finalTotal: number;
}

export function calculateOrderPricing(
  subtotal: number,
  rawCouponCode?: string,
  paymentMethod: string = 'upi',
  isEligibleForFirstOrder: boolean = true
): PricingBreakdown {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const coupon = (rawCouponCode || '').trim().toUpperCase();

  let discountAmount = 0;
  let isCouponApplied = false;
  let couponError: string | undefined = undefined;

  if (coupon === 'FIRST20') {
    if (isEligibleForFirstOrder) {
      discountAmount = Math.round(safeSubtotal * 0.20);
      isCouponApplied = true;
    } else {
      couponError = 'This coupon is valid only on your first order.';
    }
  } else if (coupon !== '') {
    couponError = 'Invalid coupon code.';
  }

  const discountedSubtotal = Math.max(0, safeSubtotal - discountAmount);
  
  // Shipping rule: Free for orders >= ₹1000, else ₹50
  const isFreeShipping = safeSubtotal >= 1000;
  const shippingAmount = isFreeShipping ? 0 : 50;

  // COD charge: ₹10 only if paymentMethod is 'cod'
  const isCod = paymentMethod.toLowerCase() === 'cod';
  const codCharge = isCod ? 10 : 0;

  const finalTotal = discountedSubtotal + shippingAmount + codCharge;

  return {
    subtotal: safeSubtotal,
    couponCode: isCouponApplied ? 'FIRST20' : '',
    discountAmount,
    isCouponApplied,
    couponError,
    discountedSubtotal,
    shippingAmount,
    isFreeShipping,
    codCharge,
    finalTotal,
  };
}

