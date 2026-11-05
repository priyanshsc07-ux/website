import { NextRequest, NextResponse } from 'next/server';
import { getOrders, saveOrder } from '../../../../lib/ordersDb';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch (parseErr: any) {
    console.error('[POST /api/orders/verify-payment] JSON parse error:', parseErr?.message);
    return NextResponse.json({ success: false, error: 'Invalid JSON request payload.' }, { status: 400 });
  }

  console.log('[POST /api/orders/verify-payment] Incoming verification:', JSON.stringify(body));

  try {
    const orderId = String(body?.orderId || '').trim();
    const rawUtr = String(body?.utrNumber || '').trim();

    if (!orderId) {
      return NextResponse.json({ success: false, error: 'Order ID is required.' }, { status: 400 });
    }

    // UTR must be numeric and between 8 to 20 digits (standard Indian UPI reference is 12 digits)
    const cleanedUtr = rawUtr.replace(/\D/g, '');
    if (!cleanedUtr || cleanedUtr.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 12-digit UPI / UTR Transaction Reference ID.' },
        { status: 400 }
      );
    }

    const orders = await getOrders();
    const order = orders.find((o) => o?.orderId === orderId);

    if (!order) {
      console.warn('[POST /api/orders/verify-payment] Order not found for ID:', orderId);
      return NextResponse.json({ success: false, error: 'Order not found.' }, { status: 404 });
    }

    // Update order with UTR and status
    order.utrNumber = cleanedUtr;
    order.status = 'PAYMENT_SUBMITTED_PENDING_VERIFICATION';

    await saveOrder(order);
    console.log('[POST /api/orders/verify-payment] Payment reference recorded for order:', orderId, 'UTR:', cleanedUtr);

    return NextResponse.json({
      success: true,
      orderId: order.orderId,
      status: order.status,
      message: 'Payment reference submitted successfully. Verification in progress.',
    });
  } catch (error: any) {
    console.error('[POST /api/orders/verify-payment] Payment verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment.', details: error?.message || 'Server error' },
      { status: 500 }
    );
  }
}
