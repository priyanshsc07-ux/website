import { NextRequest, NextResponse } from 'next/server';
import { createOrder, OrderPaymentMethod } from '@/lib/orders';

export const dynamic = 'force-dynamic';

const paymentMethods: OrderPaymentMethod[] = [
  'phonepe',
  'google-pay',
  'whatsapp-payment',
  'other-upi-app',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!isRecord(parsed)) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    body = parsed;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const customer = isRecord(body.customer) ? body.customer : null;
  const paymentMethod = body.paymentMethod;
  if (
    typeof body.productId !== 'number' ||
    typeof body.size !== 'string' ||
    typeof body.quantity !== 'number' ||
    typeof paymentMethod !== 'string' ||
    !paymentMethods.includes(paymentMethod as OrderPaymentMethod) ||
    !customer ||
    typeof customer.name !== 'string' ||
    typeof customer.mobile !== 'string' ||
    typeof customer.address !== 'string' ||
    typeof customer.pincode !== 'string' ||
    typeof customer.city !== 'string' ||
    typeof customer.state !== 'string'
  ) {
    return NextResponse.json({ error: 'Incomplete or invalid order details.' }, { status: 400 });
  }

  try {
    const order = await createOrder({
      productId: body.productId,
      size: body.size,
      quantity: body.quantity,
      paymentMethod: paymentMethod as OrderPaymentMethod,
      submissionReference: typeof body.submissionReference === 'string' ? body.submissionReference : undefined,
      customer: {
        name: customer.name,
        mobile: customer.mobile,
        address: customer.address,
        pincode: customer.pincode,
        city: customer.city,
        state: customer.state,
      },
    });

    return NextResponse.json({
      orderId: order.public_order_id,
      submissionReference: order.submission_reference,
      status: order.order_status,
      paymentStatus: order.payment_status,
      paymentMethod: order.payment_method,
      totalAmount: order.total_amount,
    });
  } catch (error) {
    console.error('Order creation failed', error);
    const message = error instanceof Error ? error.message : 'Unable to create order.';
    const status = message.includes('SUPABASE_') ? 503 : 400;
    return NextResponse.json({ error: status === 503 ? 'Order service is not configured.' : message }, { status });
  }
}
