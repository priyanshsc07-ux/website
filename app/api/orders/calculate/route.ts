import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '../../../../lib/productsDb';
import productsData from '../../../../data/products.json';
import { calculateOrderPricing, validateIndianMobile } from '../../../../lib/validation';
import { isEligibleForFirstOrderCoupon } from '../../../../lib/ordersDb';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch (parseErr: any) {
    console.error('[POST /api/orders/calculate] JSON parse error:', parseErr?.message);
    return NextResponse.json({ error: 'Invalid JSON request payload.' }, { status: 400 });
  }

  try {
    const productId = Number(body.productId);
    const quantity = Math.max(1, Number(body.quantity) || 1);
    const rawCoupon = body.couponCode;
    const paymentMethod = body.paymentMethod || 'upi';
    const rawPhone = body.phone;

    const product = (await getProductById(productId)) || productsData.find((p) => p.id === productId);
    if (!product) {
      console.warn('[POST /api/orders/calculate] Product not found for ID:', productId);
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const subtotal = product.discountPrice * quantity;

    let isEligible = true;
    if (rawPhone) {
      const phoneValidation = validateIndianMobile(rawPhone);
      if (phoneValidation.isValid && phoneValidation.normalizedValue) {
        isEligible = await isEligibleForFirstOrderCoupon(phoneValidation.normalizedValue);
      }
    }

    const breakdown = calculateOrderPricing(subtotal, rawCoupon, paymentMethod, isEligible);

    return NextResponse.json({
      productId: product.id,
      productName: product.name,
      unitPrice: product.discountPrice,
      quantity,
      ...breakdown,
    });
  } catch (error: any) {
    console.error('[POST /api/orders/calculate] Error calculating pricing:', error);
    return NextResponse.json(
      { error: 'Failed to calculate order pricing', details: error?.message || 'Server error' },
      { status: 500 }
    );
  }
}
