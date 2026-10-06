import { NextRequest, NextResponse } from 'next/server';
import { isEligibleForFirstOrderCoupon } from '../../../../lib/ordersDb';
import { validateIndianMobile } from '../../../../lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawCoupon = (body.couponCode || '').trim();
    const rawPhone = (body.phone || '').trim();

    if (!rawCoupon) {
      return NextResponse.json(
        { isValid: false, error: 'Please enter a coupon code.' },
        { status: 400 }
      );
    }

    const couponCode = rawCoupon.toUpperCase();
    if (couponCode !== 'FIRST20') {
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
      return NextResponse.json(
        { isValid: false, error: 'This coupon is valid only on your first order.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      isValid: true,
      couponCode: 'FIRST20',
      discountPercentage: 20,
      message: '✓ FIRST20 applied — 20% OFF',
    });
  } catch {
    return NextResponse.json(
      { isValid: false, error: 'Failed to validate coupon.' },
      { status: 500 }
    );
  }
}

