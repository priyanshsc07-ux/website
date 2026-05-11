import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const GALLERY_PATH = path.join(process.cwd(), 'data', 'product-gallery.json');

function normalizeImages(images: unknown): string[] {
  if (!Array.isArray(images)) return [];
  return images
    .filter((u): u is string => typeof u === 'string')
    .map((u) => u.trim())
    .filter(Boolean);
}

export async function POST(req: NextRequest) {
  const configured = process.env.ADMIN_SECRET;
  if (!configured) {
    return NextResponse.json(
      { error: 'Server missing ADMIN_SECRET. Add it to .env.local for admin saves.' },
      { status: 503 }
    );
  }

  const provided = req.headers.get('x-admin-secret');
  if (!provided || provided !== configured) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { productId?: number; images?: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const productId = body.productId;
  if (typeof productId !== 'number' || !Number.isFinite(productId) || productId < 1) {
    return NextResponse.json({ error: 'Invalid productId' }, { status: 400 });
  }

  const images = normalizeImages(body.images);
  for (const url of images) {
    if (!/^https?:\/\//i.test(url)) {
      return NextResponse.json(
        { error: `Invalid image URL (must start with http:// or https://): ${url.slice(0, 48)}…` },
        { status: 400 }
      );
    }
  }

  let data: Record<string, string[]> = {};
  try {
    const raw = await fs.readFile(GALLERY_PATH, 'utf-8');
    data = JSON.parse(raw) as Record<string, string[]>;
    if (typeof data !== 'object' || data === null) data = {};
  } catch {
    data = {};
  }

  data[String(productId)] = images;
  await fs.writeFile(GALLERY_PATH, JSON.stringify(data, null, 2) + '\n', 'utf-8');

  return NextResponse.json({ ok: true, productId, count: images.length });
}
