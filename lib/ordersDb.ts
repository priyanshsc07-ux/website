import { promises as fs } from 'fs';
import path from 'path';

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  address: string;
  pincode: string;
  productId: number;
  productName: string;
  size: string;
  quantity: number;
  subtotal: number;
  couponCode: string;
  discountAmount: number;
  shippingAmount: number;
  codCharge: number;
  finalTotal: number;
  paymentMethod: 'upi' | 'cod' | 'whatsapp';
  utrNumber?: string;
  status:
    | 'PENDING_PAYMENT'
    | 'PAYMENT_SUBMITTED_PENDING_VERIFICATION'
    | 'COD_PENDING_CONFIRMATION'
    | 'WHATSAPP_INQUIRY_PENDING'
    | 'CONFIRMED'
    | 'CANCELLED';
}

const ORDERS_FILE_PATH = path.join(process.cwd(), 'data', 'orders.json');

// Global in-memory cache to guarantee persistence across requests even on read-only serverless filesystems (e.g. Vercel)
declare global {
  // eslint-disable-next-line no-var
  var __DRAVON_ORDERS_CACHE__: OrderRecord[] | undefined;
}

if (!globalThis.__DRAVON_ORDERS_CACHE__) {
  globalThis.__DRAVON_ORDERS_CACHE__ = [];
}

export async function getOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Merge with in-memory orders
      const fileOrderIds = new Set(parsed.map((o) => o?.orderId));
      const inMemoryOnly = (globalThis.__DRAVON_ORDERS_CACHE__ || []).filter(
        (o) => o && !fileOrderIds.has(o.orderId)
      );
      const combined = [...parsed, ...inMemoryOnly];
      globalThis.__DRAVON_ORDERS_CACHE__ = combined;
      return combined;
    }
  } catch {
    // If reading file fails or file doesn't exist, use in-memory store
  }
  return globalThis.__DRAVON_ORDERS_CACHE__ || [];
}

export async function saveOrder(order: OrderRecord): Promise<void> {
  if (!order || !order.orderId) {
    throw new Error('Cannot save invalid order record.');
  }

  // 1. Update in-memory cache immediately
  if (!globalThis.__DRAVON_ORDERS_CACHE__) {
    globalThis.__DRAVON_ORDERS_CACHE__ = [];
  }
  const existingIdx = globalThis.__DRAVON_ORDERS_CACHE__.findIndex(
    (o) => o && o.orderId === order.orderId
  );
  if (existingIdx >= 0) {
    globalThis.__DRAVON_ORDERS_CACHE__[existingIdx] = order;
  } else {
    globalThis.__DRAVON_ORDERS_CACHE__.push(order);
  }

  // 2. Attempt disk write (fails gracefully on read-only hosting like Vercel)
  try {
    const dir = path.dirname(ORDERS_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    const allOrders = globalThis.__DRAVON_ORDERS_CACHE__;
    await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify(allOrders, null, 2) + '\n', 'utf-8');
  } catch (fileErr: any) {
    console.warn(
      `[Orders DB] Notice: Disk write skipped or failed (${fileErr?.code || fileErr?.message || 'Read-only'}). Order ${order.orderId} is safely held in memory.`
    );
  }

  // 3. Optional Supabase syncing if credentials are provided in .env
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (supabaseUrl && supabaseKey) {
    try {
      const restUrl = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/orders`;
      await fetch(restUrl, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          public_order_id: order.orderId,
          customer_name: order.customerName,
          mobile: order.customerPhone,
          address: order.address,
          pincode: order.pincode,
          product_id: order.productId,
          product_name: order.productName,
          size: order.size,
          quantity: order.quantity,
          unit_amount: Math.round(order.subtotal / (order.quantity || 1)),
          total_amount: order.finalTotal,
          payment_method: order.paymentMethod,
          payment_status: order.status === 'CONFIRMED' ? 'PAID' : 'PENDING',
          order_status: order.status,
          utr_number: order.utrNumber || null,
        }),
      });
    } catch (supabaseErr: any) {
      console.warn('[Orders DB] Supabase sync attempt failed:', supabaseErr?.message);
    }
  }
}

/**
 * Checks if a phone number has already used the FIRST20 coupon or has a completed/confirmed order.
 */
export async function isEligibleForFirstOrderCoupon(phone: string): Promise<boolean> {
  if (!phone) return true;
  const orders = await getOrders();
  const normalizedTarget = phone.replace(/\D/g, '').slice(-10);

  const existingUsage = orders.find((o) => {
    if (!o) return false;
    const orderPhone = (o.customerPhone || '').replace(/\D/g, '').slice(-10);
    const isSameCustomer = orderPhone === normalizedTarget;
    if (!isSameCustomer || o.status === 'CANCELLED') return false;

    const usedCoupon = (o.couponCode || '').toUpperCase() === 'FIRST20';
    const isCompletedOrder = [
      'CONFIRMED',
      'COD_PENDING_CONFIRMATION',
      'PAYMENT_SUBMITTED_PENDING_VERIFICATION',
    ].includes(o.status);

    return usedCoupon || isCompletedOrder;
  });

  return !existingUsage;
}
