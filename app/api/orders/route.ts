import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '../../../lib/productsDb';
import productsData from '../../../data/products.json';
import {
  validateFullName,
  validateIndianMobile,
  validatePincode,
  calculateOrderPricing,
} from '../../../lib/validation';
import { isEligibleForFirstOrderCoupon, saveOrder, OrderRecord } from '../../../lib/ordersDb';
import { logServerEnvStatus } from '../../../lib/env';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  // Log environment status on initial requests
  logServerEnvStatus();

  let body: any;
  try {
    body = await req.json();
  } catch (parseErr: any) {
    console.error('[POST /api/orders] Failed to parse request JSON:', parseErr?.message);
    return NextResponse.json(
      {
        success: false,
        error: 'Invalid JSON payload received by server.',
        details: parseErr?.message || 'Check request body formatting.',
      },
      { status: 400 }
    );
  }

  console.log('[POST /api/orders] Incoming order request at', new Date().toISOString());
  console.log('[POST /api/orders] Request Payload:', JSON.stringify(body, null, 2));

  try {
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Request body must be a valid JSON object.' },
        { status: 400 }
      );
    }

    // Extract customer details supporting both flat and nested schemas
    const rawName = String(
      body.name || body.fullName || body.customer?.name || body.customer?.fullName || ''
    ).trim();

    const rawPhone = String(
      body.phone ||
        body.mobile ||
        body.mobileNumber ||
        body.customer?.phone ||
        body.customer?.mobile ||
        body.customer?.mobileNumber ||
        ''
    ).trim();

    const rawAddress = String(
      body.address || body.fullAddress || body.customer?.address || body.customer?.fullAddress || ''
    ).trim();

    const rawPincode = String(
      body.pincode || body.customer?.pincode || ''
    ).trim();

    // 1. Validate Customer Name
    const nameValidation = validateFullName(rawName);
    if (!nameValidation.isValid || !nameValidation.normalizedValue) {
      console.warn('[POST /api/orders] Customer Name validation failed:', nameValidation.error, 'Received:', rawName);
      return NextResponse.json(
        { success: false, error: nameValidation.error || 'Please enter your full name.' },
        { status: 400 }
      );
    }

    // 2. Validate Customer Mobile Number
    const phoneValidation = validateIndianMobile(rawPhone);
    if (!phoneValidation.isValid || !phoneValidation.normalizedValue) {
      console.warn('[POST /api/orders] Phone validation failed:', phoneValidation.error, 'Received:', rawPhone);
      return NextResponse.json(
        { success: false, error: phoneValidation.error || 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    // 3. Validate Delivery Address
    if (!rawAddress || rawAddress.length < 5) {
      console.warn('[POST /api/orders] Delivery Address too short:', rawAddress);
      return NextResponse.json(
        { success: false, error: 'Please enter a complete delivery address (minimum 5 characters).' },
        { status: 400 }
      );
    }

    // 4. Validate Pincode (Optional)
    const pincodeValidation = validatePincode(rawPincode);
    if (!pincodeValidation.isValid) {
      console.warn('[POST /api/orders] Pincode validation failed:', pincodeValidation.error, 'Received:', rawPincode);
      return NextResponse.json(
        { success: false, error: pincodeValidation.error || 'Please enter a valid 6-digit pincode or leave it empty.' },
        { status: 400 }
      );
    }

    // 5. Validate Product
    const productId = Number(body.productId);
    if (!productId || isNaN(productId)) {
      console.warn('[POST /api/orders] Invalid product ID:', body.productId);
      return NextResponse.json(
        { success: false, error: 'Invalid product ID supplied.' },
        { status: 400 }
      );
    }

    const product = (await getProductById(productId)) || productsData.find((p) => p.id === productId);
    if (!product) {
      console.warn('[POST /api/orders] Product not found for ID:', productId);
      return NextResponse.json(
        { success: false, error: `Product with ID ${productId} is not available.` },
        { status: 400 }
      );
    }

    // 6. Validate Size and Quantity
    const size = String(body.size || '').trim();
    if (!size || !product.sizes.includes(size)) {
      console.warn('[POST /api/orders] Invalid size selected:', size, 'Available:', product.sizes);
      return NextResponse.json(
        {
          success: false,
          error: `Selected size "${size || 'empty'}" is not available for ${product.name}. Available: ${product.sizes.join(', ')}`,
        },
        { status: 400 }
      );
    }

    const quantity = Math.max(1, Math.min(100, Number(body.quantity) || 1));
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

    // 10. Persist order safely
    await saveOrder(orderRecord);
    console.log('[POST /api/orders] Order created successfully:', orderId, 'Total: ₹' + pricing.finalTotal);

    return NextResponse.json({
      success: true,
      order: orderRecord,
      pricing,
    });
  } catch (error: any) {
    console.error('[POST /api/orders] Unhandled error during order creation:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Server error while creating order.',
        details: error?.message || 'Internal server error occurred.',
      },
      { status: 500 }
    );
  }
}
