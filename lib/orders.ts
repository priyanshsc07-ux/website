import { randomBytes } from 'node:crypto';
import productsData from '@/data/products.json';
import { calculateCheckoutTotals } from '@/lib/checkout';
import {
  findSupabaseOrderBySubmissionReference,
  insertSupabaseOrder,
  findSupabaseOrderByPublicId,
  submitSupabasePaymentVerification,
  claimSupabaseWhatsAppNotification,
  markSupabaseWhatsAppNotificationSent,
  markSupabaseWhatsAppNotificationFailed,
} from '@/lib/supabase-admin';
import { sendMerchantOrderVerificationNotification } from '@/lib/whatsapp';

export const ORDER_STATUSES = [
  'PAYMENT_PENDING',
  'PAYMENT_VERIFICATION_PENDING',
  'PAID',
  'PAYMENT_REJECTED',
  'CANCELLED',
] as const;

export const PAYMENT_STATUSES = ['PENDING', 'VERIFICATION_PENDING', 'PAID', 'REJECTED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type OrderPaymentMethod = 'phonepe' | 'google-pay' | 'whatsapp-payment' | 'other-upi-app';

export type SupabaseOrderRow = {
  id: string;
  public_order_id: string;
  customer_name: string;
  mobile: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  product_id: number;
  product_name: string;
  size: string;
  quantity: number;
  unit_amount: number;
  total_amount: number;
  payment_method: OrderPaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  utr_number: string | null;
  payment_submitted_at: string | null;
  merchant_decision_at: string | null;
  rejection_reason: string | null;
  whatsapp_notification_status: 'PENDING' | 'SENDING' | 'SENT' | 'FAILED';
  whatsapp_notification_sent_at: string | null;
  whatsapp_notification_error: string | null;
  submission_reference: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateOrderInput = {
  productId: number;
  size: string;
  quantity: number;
  paymentMethod: OrderPaymentMethod;
  submissionReference?: string;
  customer: {
    name: string;
    mobile: string;
    address: string;
    pincode: string;
    city: string;
    state: string;
  };
};

type Product = (typeof productsData)[number];

function requiredText(value: string, field: string) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${field} is required.`);
  return trimmed;
}

function createPublicOrderId() {
  const date = new Date();
  const datePart = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]
    .map((value, index) => index === 0 ? String(value) : String(value).padStart(2, '0'))
    .join('');
  return `DW-${datePart}-${randomBytes(5).toString('hex').toUpperCase()}`;
}

function validateProduct(productId: number, size: string, quantity: number): Product {
  if (!Number.isInteger(productId)) throw new Error('Invalid product ID.');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new Error('Quantity must be between 1 and 100.');

  const product = productsData.find((candidate) => candidate.id === productId);
  if (!product) throw new Error('Product is unavailable.');
  if (!product.sizes.includes(size)) throw new Error('Selected size is unavailable for this product.');
  return product;
}

function validateMobile(mobile: string) {
  const value = requiredText(mobile, 'Mobile number');
  if (!/^[6-9]\d{9}$/.test(value)) throw new Error('Invalid mobile number.');
  return value;
}

function validatePincode(pincode: string) {
  const value = requiredText(pincode, 'Pincode');
  if (!/^\d{6}$/.test(value)) throw new Error('Invalid pincode.');
  return value;
}

export async function createOrder(input: CreateOrderInput) {
  const product = validateProduct(input.productId, input.size.trim(), input.quantity);
  const submissionReference = input.submissionReference?.trim() || null;

  if (submissionReference) {
    const existing = await findSupabaseOrderBySubmissionReference(submissionReference);
    if (existing) return existing;
  }

  const unitAmount = product.discountPrice;
  const { total: totalAmount } = calculateCheckoutTotals({ productPrice: unitAmount, quantity: input.quantity });

  return insertSupabaseOrder({
    public_order_id: createPublicOrderId(),
    customer_name: requiredText(input.customer.name, 'Customer name'),
    mobile: validateMobile(input.customer.mobile),
    address: requiredText(input.customer.address, 'Address'),
    pincode: validatePincode(input.customer.pincode),
    city: requiredText(input.customer.city, 'City'),
    state: requiredText(input.customer.state, 'State'),
    product_id: product.id,
    product_name: product.name,
    size: input.size.trim(),
    quantity: input.quantity,
    unit_amount: unitAmount,
    total_amount: totalAmount,
    payment_method: input.paymentMethod,
    payment_status: 'PENDING',
    order_status: 'PAYMENT_PENDING',
    utr_number: null,
    payment_submitted_at: null,
    merchant_decision_at: null,
    rejection_reason: null,
    whatsapp_notification_status: 'PENDING',
    whatsapp_notification_sent_at: null,
    whatsapp_notification_error: null,
    submission_reference: submissionReference,
  });
}

export async function notifyMerchantAfterPaymentSubmission(order: SupabaseOrderRow) {
  const claimed = await claimSupabaseWhatsAppNotification(order.public_order_id);
  if (!claimed) return { order, sent: false, skipped: true };

  try {
    await sendMerchantOrderVerificationNotification(claimed);
    const updated = await markSupabaseWhatsAppNotificationSent(order.public_order_id);
    return { order: updated ?? claimed, sent: true, skipped: false };
  } catch (error) {
    const safeMessage = error instanceof Error ? error.message : 'Unknown WhatsApp notification error.';
    let failed = claimed;
    try {
      failed = (await markSupabaseWhatsAppNotificationFailed(order.public_order_id, safeMessage)) ?? claimed;
    } catch (recordError) {
      console.error('Unable to persist WhatsApp notification failure', recordError);
    }
    console.error('Merchant WhatsApp notification failed', safeMessage);
    return { order: failed, sent: false, skipped: false };
  }
}

export async function submitPaymentVerification(publicOrderId: string, utrNumber: string) {
  const normalizedId = publicOrderId.trim();
  if (!/^DW-\d{8}-[A-F0-9]{10}$/.test(normalizedId)) {
    throw new Error('Invalid order ID.');
  }

  const current = await findSupabaseOrderByPublicId(normalizedId);
  if (!current) return null;

  if (current.order_status !== 'PAYMENT_PENDING') return current;

  const updated = await submitSupabasePaymentVerification(normalizedId, utrNumber);
  if (updated) return updated;

  // Another identical request may have won the conditional update. Returning
  // the latest row makes repeated clicks idempotent for the customer.
  return findSupabaseOrderByPublicId(normalizedId);
}
