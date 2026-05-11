import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const GALLERY_PATH = path.join(process.cwd(), 'data', 'product-gallery.json');

export async function GET() {
  try {
    const raw = await fs.readFile(GALLERY_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({});
  }
}
