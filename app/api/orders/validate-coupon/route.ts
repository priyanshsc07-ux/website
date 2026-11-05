import { NextRequest, NextResponse } from 'next/server';
import { isEligibleForFirstOrderCoupon } from '../../../../lib/ordersDb';
import { validateIndianMobile } from '../../../../lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch (parseErr: any) {
    console.error('[POST /api/orders/validate-coupon] JSON parse error:', parseErr?.message);
    return NextResponse.json({ isValid: false, error: 'Invalid JSON request payload.' }, { status: 400 });
  }

  console.log('[POST /api/orders/validate-coupon] Validating coupon:', JSON.stringify(body));

  try {
    const rawCoupon = String(body?.couponCode || '').trim();
    const rawPhone = String(body?.phone || '').trim();

    if (!rawCoupon) {
      return NextResponse.json(
        { isValid: false, error: 'Please enter a coupon code.' },
        { status: 400 }
      );
    }

    const couponCode = rawCoupon.toUpperCase();
    if (couponCode !== 'FIRST20') {
      console.warn('[POST /api/orders/validate-coupon] Invalid coupon code entered:', rawCoupon);
      return NextResponse.json(
        { isValid: false, error: 'Invalid coupon code.' },
        { status: 400 }
      );
    }

    // Check phone eligibility if phone provided
    let isEligible = true;
    if (rawPhone) {
      const phoneValidation = validateIndianMobile(rawPhone);
      if (phoneValidation.isValid && phoneValidation.normalizedValue) {
        isEligible = await isEligibleForFirstOrderCoupon(phoneValidation.normalizedValue);
      }
    }

    if (!isEligible) {
      console.warn('[POST /api/orders/validate-coupon] Customer ineligible for FIRST20 (previous order exists):', rawPhone);
      return NextResponse.json(
        { isValid: false, error: 'This coupon is valid only on your first order.' },
        { status: 400 }
      );
    }

    console.log('[POST /api/orders/validate-coupon] Coupon FIRST20 successfully applied for:', rawPhone || 'Guest');
    return NextResponse.json({
      isValid: true,
      couponCode: 'FIRST20',
      discountPercentage: 20,
      message: '✓ FIRST20 applied — 20% OFF',
    });
  } catch (error: any) {
    console.error('[POST /api/orders/validate-coupon] Error validating coupon:', error);
    return NextResponse.json(
      { isValid: false, error: 'Failed to validate coupon.', details: error?.message || 'Server error' },
      { status: 500 }
    );
  }
}
