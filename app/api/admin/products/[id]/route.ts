import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIE_NAME, verifySessionToken } from '@/lib/adminAuth';
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from '@/lib/productsDb';

export const dynamic = 'force-dynamic';

async function checkAdminAuth(): Promise<boolean> {
  const token = cookies().get(AUTH_COOKIE_NAME)?.value;
  const result = await verifySessionToken(token);
  return result.valid;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const isAdmin = await checkAdminAuth();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const productId = parseInt(params.id, 10);
  if (Number.isNaN(productId)) {
    return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  }

  try {
    const existing = await getProductById(productId);
    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    const updates: any = {};

    if (typeof body.name === 'string' && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.category === 'string' && body.category.trim()) {
      updates.category = body.category.trim();
    }
    if (body.originalPrice !== undefined) {
      const p = Number(body.originalPrice);
      if (!Number.isNaN(p) && p >= 0) updates.originalPrice = Math.round(p);
    }
    if (body.discountPrice !== undefined) {
      const p = Number(body.discountPrice);
      if (!Number.isNaN(p) && p >= 0) updates.discountPrice = Math.round(p);
    }
    if (Array.isArray(body.sizes) && body.sizes.length > 0) {
      updates.sizes = body.sizes
        .map((s: any) => String(s).trim().toUpperCase())
        .filter(Boolean);
    }
    if (typeof body.description === 'string') {
      updates.description = body.description.trim();
    }
    if (typeof body.image === 'string' && body.image.trim()) {
      updates.image = body.image.trim();
    }
    if (Array.isArray(body.additionalImages)) {
      updates.additionalImages = body.additionalImages
        .filter((img: any): img is string => typeof img === 'string')
        .map((s: string) => s.trim())
        .filter(Boolean);
    }
    if (typeof body.whatsappMessage === 'string' && body.whatsappMessage.trim()) {
      updates.whatsappMessage = body.whatsappMessage.trim();
    }
    if (body.inStock !== undefined) {
      updates.inStock = Boolean(body.inStock);
    }

    const updated = await updateProduct(productId, updates);

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully.',
      product: updated,
    });
  } catch (err: any) {
    console.error('[Admin Product Update Error]', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to update product.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const isAdmin = await checkAdminAuth();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const productId = parseInt(params.id, 10);
  if (Number.isNaN(productId)) {
    return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  }

  try {
    const success = await deleteProduct(productId);
    if (!success) {
      return NextResponse.json({ error: 'Product not found or already deleted.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Product #${productId} was deleted successfully.`,
    });
  } catch (err: any) {
    console.error('[Admin Product Delete Error]', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete product.' },
      { status: 500 }
    );
  }
}

