import { NextRequest, NextResponse } from 'next/server';
import { notifyMerchantAfterPaymentSubmission, submitPaymentVerification } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, { params }: { params: { orderId: string } }) {
  let body: { utr_number?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  const utrNumber = typeof body.utr_number === 'string' ? body.utr_number.trim() : '';
  if (!/^\d{12}$/.test(utrNumber)) {
    return NextResponse.json({ error: 'UTR number must contain exactly 12 digits.' }, { status: 400 });
  }

  try {
    const order = await submitPaymentVerification(params.orderId, utrNumber);
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (order.order_status !== 'PAYMENT_VERIFICATION_PENDING') {
      return NextResponse.json({ error: 'This order is no longer awaiting payment.' }, { status: 409 });
    }
    if (order.utr_number !== utrNumber) {
      return NextResponse.json({ error: 'A different UTR has already been submitted for this order.' }, { status: 409 });
    }

    const notification = await notifyMerchantAfterPaymentSubmission(order);
    return NextResponse.json({
      success: true,
      orderId: notification.order.public_order_id,
      status: notification.order.order_status,
      paymentStatus: notification.order.payment_status,
      utrNumber: notification.order.utr_number,
      paymentSubmittedAt: notification.order.payment_submitted_at,
      whatsappNotificationStatus: notification.order.whatsapp_notification_status,
    });
  } catch (error) {
    console.error('Payment verification submission failed', error);
    const message = error instanceof Error ? error.message : 'Unable to submit payment verification.';
    const status = message.includes('Invalid order ID') || message.includes('UTR') ? 400 : 503;
    return NextResponse.json({ error: status === 503 ? 'Payment service is temporarily unavailable.' : message }, { status });
  }
}
