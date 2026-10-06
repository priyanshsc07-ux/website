import { NextRequest, NextResponse } from 'next/server';
import productsData from '../../../data/products.json';
import {
  validateFullName,
  validateIndianMobile,
  validatePincode,
  calculateOrderPricing,
} from '../../../lib/validation';
import { isEligibleForFirstOrderCoupon, saveOrder, OrderRecord } from '../../../lib/ordersDb';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Validate Customer Name
    const nameValidation = validateFullName(body.name);
    if (!nameValidation.isValid || !nameValidation.normalizedValue) {
      return NextResponse.json({ error: nameValidation.error || 'Please enter your full name.' }, { status: 400 });
    }

    // 2. Validate Customer Mobile Number
    const phoneValidation = validateIndianMobile(body.phone);
    if (!phoneValidation.isValid || !phoneValidation.normalizedValue) {
      return NextResponse.json({ error: phoneValidation.error || 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    // 3. Validate Delivery Address
    const rawAddress = (body.address || '').trim();
    if (!rawAddress || rawAddress.length < 5) {
      return NextResponse.json({ error: 'Please enter a complete delivery address (minimum 5 characters).' }, { status: 400 });
    }

    // 4. Validate Pincode (Optional)
    const pincodeValidation = validatePincode(body.pincode);
    if (!pincodeValidation.isValid) {
      return NextResponse.json({ error: pincodeValidation.error || 'Please enter a valid 6-digit pincode or leave it empty.' }, { status: 400 });
    }

    // 5. Validate Product
    const productId = Number(body.productId);
    const product = productsData.find((p) => p.id === productId);
    if (!product) {
      return NextResponse.json({ error: 'Invalid product selected.' }, { status: 400 });
    }

    // 6. Validate Size and Quantity
    const size = (body.size || '').trim();
    if (!product.sizes.includes(size)) {
      return NextResponse.json({ error: `Selected size "${size}" is not available for this product.` }, { status: 400 });
    }

    const quantity = Math.max(1, Number(body.quantity) || 1);
    const subtotal = product.discountPrice * quantity;

    // 7. Validate First-Order Coupon Eligibility
    const rawCoupon = body.couponCode;
    const isEligibleForCoupon = await isEligibleForFirstOrderCoupon(phoneValidation.normalizedValue);

    // 8. Server-side authoritative calculation
    const paymentMethod: 'upi' | 'cod' | 'whatsapp' = ['upi', 'cod', 'whatsapp'].includes(body.paymentMethod)
      ? body.paymentMethod
      : 'upi';

    const pricing = calculateOrderPricing(subtotal, rawCoupon, paymentMethod, isEligibleForCoupon);

    // 9. Generate Order Record
    const orderId = `DV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // Status is strictly PENDING until payment or verification step
    let initialStatus: OrderRecord['status'] = 'PENDING_PAYMENT';
    if (paymentMethod === 'cod') {
      initialStatus = 'COD_PENDING_CONFIRMATION';
    } else if (paymentMethod === 'whatsapp') {
      initialStatus = 'WHATSAPP_INQUIRY_PENDING';
    }

    const orderRecord: OrderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      customerName: nameValidation.normalizedValue,
      customerPhone: phoneValidation.normalizedValue,
      address: rawAddress,
      pincode: pincodeValidation.normalizedValue || '',
      productId: product.id,
      productName: product.name,
      size,
      quantity,
      subtotal: pricing.subtotal,
      couponCode: pricing.couponCode,
      discountAmount: pricing.discountAmount,
      shippingAmount: pricing.shippingAmount,
      codCharge: pricing.codCharge,
      finalTotal: pricing.finalTotal,
      paymentMethod,
      status: initialStatus,
    };

    await saveOrder(orderRecord);

    return NextResponse.json({
      success: true,
      order: orderRecord,
      pricing,
    });
  } catch {
    return NextResponse.json({ error: 'Server error while creating order.' }, { status: 500 });
  }
}

