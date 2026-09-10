import { NextRequest, NextResponse } from 'next/server';
import { findSupabaseOrderByPublicId } from '@/lib/supabase-admin';
import type { OrderPaymentMethod } from '@/lib/orders';

export const dynamic = 'force-dynamic';

const paymentMethods: OrderPaymentMethod[] = [
  'phonepe',
  'google-pay',
  'whatsapp-payment',
  'other-upi-app',
];

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const method = request.nextUrl.searchParams.get('method');
  if (!method || !paymentMethods.includes(method as OrderPaymentMethod)) {
    return NextResponse.json({ error: 'Invalid payment method.' }, { status: 400 });
  }

  const merchantVpa = process.env.UPI_MERCHANT_VPA?.trim();
  if (!merchantVpa) {
    return NextResponse.json(
      { error: 'UPI_MERCHANT_VPA must be configured before UPI payment can be initiated.' },
      { status: 503 }
    );
  }

  try {
    const order = await findSupabaseOrderByPublicId(params.orderId);
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (order.order_status !== 'PAYMENT_PENDING') {
      return NextResponse.json({ error: 'This order is no longer awaiting payment.' }, { status: 409 });
    }

    const query = new URLSearchParams({
      pa: merchantVpa,
      pn: process.env.UPI_MERCHANT_NAME?.trim() || 'DRAVON WEAR',
      am: Number(order.total_amount).toFixed(2),
      cu: 'INR',
      tn: `DRAVON WEAR ${order.public_order_id}`,
    });

    return NextResponse.json({
      orderId: order.public_order_id,
      paymentMethod: method,
      paymentUri: `upi://pay?${query.toString()}`,
      status: order.order_status,
    });
  } catch (error) {
    console.error('Payment intent creation failed', error);
    return NextResponse.json({ error: 'Payment service is temporarily unavailable.' }, { status: 503 });
  }
}
