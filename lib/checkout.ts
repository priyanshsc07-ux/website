export const CHECKOUT_STORAGE_KEY = 'dravon-wear-checkout';

export type CustomerInformation = {
  fullName: string;
  mobileNumber: string;
  fullAddress: string;
  pincode: string;
  city: string;
  state: string;
  postalArea: string;
  district: string;
};

export type PaymentMethod = 'phonepe' | 'google-pay' | 'whatsapp-payment' | 'other-upi-app';

export type CheckoutData = {
  productId: number;
  productName: string;
  selectedSize: string;
  quantity: number;
  productPrice: number;
  orderId: string;
  /** Stable client submission key used only for server-side idempotency. */
  submissionReference?: string;
  customer?: CustomerInformation;
  paymentPrepared?: boolean;
  selectedPaymentMethod?: PaymentMethod;
};

// TODO: Configure the shipping fee before production. Orders of ₹1,000 or more ship free.
export const SHIPPING_FEE = 0;

export const emptyCustomerInformation: CustomerInformation = {
  fullName: '',
  mobileNumber: '',
  fullAddress: '',
  pincode: '',
  city: '',
  state: '',
  postalArea: '',
  district: '',
};

export function hasCompleteCustomerInformation(customer: CustomerInformation | undefined) {
  return Boolean(
    customer &&
      customer.fullName.trim() &&
      /^[6-9]\d{9}$/.test(customer.mobileNumber.trim()) &&
      customer.fullAddress.trim() &&
      /^\d{6}$/.test(customer.pincode.trim()) &&
      customer.city.trim() &&
      customer.state.trim() &&
      customer.postalArea.trim() &&
      customer.district.trim()
  );
}

export function createTemporaryOrderId(date = new Date()) {
  const datePart = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `DW-${datePart}-${suffix}`;
}

export function isValidCheckoutData(value: unknown): value is CheckoutData {
  if (!value || typeof value !== 'object') return false;

  const data = value as Partial<CheckoutData>;
  return (
    typeof data.productId === 'number' &&
    typeof data.productName === 'string' &&
    typeof data.selectedSize === 'string' &&
    typeof data.quantity === 'number' &&
    data.quantity > 0 &&
    typeof data.productPrice === 'number' &&
    data.productPrice >= 0 &&
    typeof data.orderId === 'string'
  );
}

export function calculateCheckoutTotals(checkout: Pick<CheckoutData, 'productPrice' | 'quantity'>) {
  const subtotal = checkout.productPrice * checkout.quantity;
  const shipping = subtotal >= 1000 ? 0 : SHIPPING_FEE;

  return { subtotal, shipping, total: subtotal + shipping };
}
