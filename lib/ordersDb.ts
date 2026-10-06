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
  status: 'PENDING_PAYMENT' | 'PAYMENT_SUBMITTED_PENDING_VERIFICATION' | 'COD_PENDING_CONFIRMATION' | 'WHATSAPP_INQUIRY_PENDING' | 'CONFIRMED' | 'CANCELLED';
}

const ORDERS_FILE_PATH = path.join(process.cwd(), 'data', 'orders.json');

export async function getOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveOrder(order: OrderRecord): Promise<void> {
  const orders = await getOrders();
  const existingIdx = orders.findIndex((o) => o.orderId === order.orderId);
  if (existingIdx >= 0) {
    orders[existingIdx] = order;
  } else {
    orders.push(order);
  }
  await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify(orders, null, 2) + '\n', 'utf-8');
}

/**
 * Checks if a phone number has already used the FIRST20 coupon or has a completed/confirmed order.
 */
export async function isEligibleForFirstOrderCoupon(phone: string): Promise<boolean> {
  if (!phone) return true;
  const orders = await getOrders();
  const normalizedTarget = phone.replace(/\D/g, '').slice(-10);

  const existingUsage = orders.find((o) => {
    const orderPhone = (o.customerPhone || '').replace(/\D/g, '').slice(-10);
    const isSameCustomer = orderPhone === normalizedTarget;
    if (!isSameCustomer || o.status === 'CANCELLED') return false;

    const usedCoupon = (o.couponCode || '').toUpperCase() === 'FIRST20';
    const isCompletedOrder = ['CONFIRMED', 'COD_PENDING_CONFIRMATION', 'PAYMENT_SUBMITTED_PENDING_VERIFICATION'].includes(o.status);

    return usedCoupon || isCompletedOrder;
  });

  return !existingUsage;
}

