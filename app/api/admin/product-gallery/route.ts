import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifySessionToken } from '@/lib/adminAuth';
import {
  getSupabaseProductGalleryById,
  upsertSupabaseProductGallery,
} from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

function normalizeImages(images: unknown): string[] {
  if (!Array.isArray(images)) return [];
  return images
    .filter((u): u is string => typeof u === 'string')
    .map((u) => u.trim())
    .filter(Boolean);
}

function normalizeProductId(raw: unknown): string | null {
  const key = String(raw ?? '').trim();
  if (!key || !/^[a-zA-Z0-9_-]{1,64}$/.test(key)) return null;
  return key;
}

async function checkGalleryAdminAuth(
  req: NextRequest
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const providedSecret = req.headers.get('x-admin-secret')?.trim();
  const configuredSecret = process.env.ADMIN_SECRET?.trim();

  if (providedSecret) {
    if (!configuredSecret) {
      return {
        ok: false,
        status: 503,
        error: 'Server missing ADMIN_SECRET. Sign in via /admin/login or configure ADMIN_SECRET.',
      };
    }
    if (providedSecret === configuredSecret) {
      return { ok: true };
    }
    return { ok: false, status: 401, error: 'Unauthorized' };
  }

  const sessionToken = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = await verifySessionToken(sessionToken);
  if (session.valid) {
    return { ok: true };
  }

  return { ok: false, status: 401, error: 'Unauthorized' };
}

function handleSupabaseError(context: string, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unknown database error';
  const isConfigError = message.includes('SUPABASE_URL') || message.includes('SUPABASE_SECRET_KEY');
  console.error(`[${context}]`, message);
  return NextResponse.json(
    {
      error: isConfigError
        ? 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY on the server.'
        : `Failed to update product gallery in Supabase: ${message}`,
    },
    { status: isConfigError ? 503 : 500, headers: NO_STORE_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  const auth = await checkGalleryAdminAuth(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status, headers: NO_STORE_HEADERS });
  }

  let body: { productId?: number | string; images?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const productKey = normalizeProductId(body.productId);
  if (!productKey) {
    return NextResponse.json({ error: 'Invalid productId' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  if (body.images !== undefined && !Array.isArray(body.images)) {
    return NextResponse.json({ error: 'Invalid images list' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const images = normalizeImages(body.images);
  for (const url of images) {
    if (!/^https?:\/\//i.test(url)) {
      return NextResponse.json(
        { error: `Invalid image URL (must start with http:// or https://): ${url.slice(0, 48)}…` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
  }

  try {
    // Upserts explicitly even when images is [] so cleared lists stay permanently empty.
    const saved = await upsertSupabaseProductGallery(productKey, images);
    const numericId = Number(saved.product_id);
    return NextResponse.json(
      {
        ok: true,
        productId: Number.isFinite(numericId) && /^\d+$/.test(saved.product_id) ? numericId : saved.product_id,
        productKey: saved.product_id,
        count: saved.images.length,
        images: saved.images,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handleSupabaseError('POST /api/admin/product-gallery', err);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await checkGalleryAdminAuth(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status, headers: NO_STORE_HEADERS });
  }

  const url = new URL(req.url);
  let body: { productId?: number | string; imageUrl?: string } = {};
  try {
    const raw = await req.text();
    if (raw.trim()) {
      body = JSON.parse(raw) as { productId?: number | string; imageUrl?: string };
    }
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const productKey = normalizeProductId(body.productId ?? url.searchParams.get('productId'));
  if (!productKey) {
    return NextResponse.json({ error: 'Invalid productId' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const targetImageUrl = String(body.imageUrl ?? url.searchParams.get('imageUrl') ?? '').trim();

  try {
    let nextImages: string[] = [];
    if (targetImageUrl) {
      const currentImages = await getSupabaseProductGalleryById(productKey);
      nextImages = currentImages.filter((item) => String(item).trim() !== targetImageUrl);
    }

    // Save [] explicitly instead of deleting the row so it stays permanently cleared.
    const saved = await upsertSupabaseProductGallery(productKey, nextImages);
    const numericId = Number(saved.product_id);
    return NextResponse.json(
      {
        ok: true,
        productId: Number.isFinite(numericId) && /^\d+$/.test(saved.product_id) ? numericId : saved.product_id,
        productKey: saved.product_id,
        count: saved.images.length,
        images: saved.images,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handleSupabaseError('DELETE /api/admin/product-gallery', err);
  }
}
