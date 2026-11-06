import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/productsDb';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category')?.trim().toLowerCase();
    const inStockOnly = searchParams.get('inStockOnly') === 'true';

    let products = await getProducts();

    if (inStockOnly) {
      products = products.filter((p) => p.inStock !== false);
    }

    if (category && category !== 'all') {
      products = products.filter((p) => p.category.toLowerCase() === category);
    }

    return NextResponse.json(
      {
        products,
        total: products.length,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=59',
        },
      }
    );
  } catch (error: any) {
    console.error('[Public Products API Error]', error);
    return NextResponse.json(
      { error: 'Failed to load products.' },
      { status: 500 }
    );
  }
}

