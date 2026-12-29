import { NextResponse } from 'next/server';
import { getSupabaseProductGalleries } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function GET() {
  try {
    const galleries = await getSupabaseProductGalleries();
    return NextResponse.json(galleries, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load product gallery.';
    const isConfigError = message.includes('SUPABASE_URL') || message.includes('SUPABASE_SECRET_KEY');
    console.error('[GET /api/product-gallery]', message);
    return NextResponse.json(
      { error: isConfigError ? 'Product gallery database is not configured.' : message },
      { status: isConfigError ? 503 : 500, headers: NO_STORE_HEADERS }
    );
  }
}
