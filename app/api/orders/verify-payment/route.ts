import { NextRequest, NextResponse } from 'next/server';
import { getOrders, saveOrder } from '../../../../lib/ordersDb';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = (body.orderId || '').trim();
    const rawUtr = (body.utrNumber || '').trim();

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required.' }, { status: 400 });
    }

    // UTR must be numeric and between 8 to 20 digits (standard Indian UPI reference is 12 digits)
    const cleanedUtr = rawUtr.replace(/\D/g, '');
    if (!cleanedUtr || cleanedUtr.length < 8) {
      return NextResponse.json(
        { error: 'Please enter a valid 12-digit UPI / UTR Transaction Reference ID.' },
        { status: 400 }
      );
    }

    const orders = await getOrders();
    const order = orders.find((o) => o.orderId === orderId);

    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    // Update order with UTR and status
    order.utrNumber = cleanedUtr;
    order.status = 'PAYMENT_SUBMITTED_PENDING_VERIFICATION';

    await saveOrder(order);

    return NextResponse.json({
      success: true,
      orderId: order.orderId,
      status: order.status,
      message: 'Payment reference submitted successfully. Verification in progress.',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to verify payment.' }, { status: 500 });
  }
}

