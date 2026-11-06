import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIE_NAME, verifySessionToken } from '@/lib/adminAuth';
import {
  createProduct,
  getProducts,
  getStorageStatus,
} from '@/lib/productsDb';

export const dynamic = 'force-dynamic';

async function checkAdminAuth(): Promise<boolean> {
  const token = cookies().get(AUTH_COOKIE_NAME)?.value;
  const result = await verifySessionToken(token);
  return result.valid;
}

export async function GET() {
  const isAdmin = await checkAdminAuth();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const products = await getProducts();
  const storage = getStorageStatus();

  return NextResponse.json({
    products,
    storage,
    count: products.length,
  });
}

export async function POST(req: NextRequest) {
  const isAdmin = await checkAdminAuth();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
    }

    const {
      name,
      category,
      originalPrice,
      discountPrice,
      sizes,
      description,
      image,
      additionalImages,
      whatsappMessage,
      inStock,
    } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Product name is required.' }, { status: 400 });
    }

    const origPriceNum = Number(originalPrice);
    const discPriceNum = Number(discountPrice);

    if (Number.isNaN(origPriceNum) || origPriceNum < 0) {
      return NextResponse.json({ error: 'Valid original price (MRP) is required.' }, { status: 400 });
    }

    if (Number.isNaN(discPriceNum) || discPriceNum < 0) {
      return NextResponse.json({ error: 'Valid sale/discount price is required.' }, { status: 400 });
    }

    if (!Array.isArray(sizes) || sizes.length === 0) {
      return NextResponse.json({ error: 'At least one size must be selected.' }, { status: 400 });
    }

    if (!image || typeof image !== 'string' || !image.trim()) {
      return NextResponse.json({ error: 'Primary image URL is required.' }, { status: 400 });
    }

    const newProduct = await createProduct({
      name: name.trim(),
      category: typeof category === 'string' && category.trim() ? category.trim() : 'oversized tshirts',
      originalPrice: Math.round(origPriceNum),
      discountPrice: Math.round(discPriceNum),
      sizes: sizes.map((s) => String(s).trim().toUpperCase()).filter(Boolean),
      description: typeof description === 'string' ? description.trim() : '',
      image: image.trim(),
      additionalImages: Array.isArray(additionalImages)
        ? additionalImages.filter((img: any): img is string => typeof img === 'string').map((s: string) => s.trim()).filter(Boolean)
        : [],
      whatsappMessage:
        typeof whatsappMessage === 'string' && whatsappMessage.trim()
          ? whatsappMessage.trim()
          : `Hi, I want to order ${name.trim()} from DRAVON WEAR.`,
      inStock: inStock !== false,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Product created successfully.',
        product: newProduct,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('[Admin Product Creation Error]', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to create product.' },
      { status: 500 }
    );
  }
}

