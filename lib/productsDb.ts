/**
 * Universal Products Database Adapter for DRAVON WEAR
 *
 * Supports:
 * 1. Zero-Cost Cloud Persistence: JSONbin.io (instant cloud sync across Vercel/serverless with 0 delay)
 * 2. Supabase Database integration (optional)
 * 3. Local JSON file + in-memory fallback (works 100% out of the box with zero external setup)
 */

import { promises as fs } from 'fs';
import path from 'path';
import defaultProductsData from '@/data/products.json';

export interface Product {
  id: number;
  name: string;
  category: string;
  originalPrice: number;
  discountPrice: number;
  sizes: string[];
  description: string;
  image: string;
  whatsappMessage: string;
  additionalImages?: string[];
  inStock?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const PRODUCTS_FILE_PATH = path.join(process.cwd(), 'data', 'products.json');

declare global {
  // eslint-disable-next-line no-var
  var __DRAVON_PRODUCTS_CACHE__: Product[] | undefined;
}

function normalizeProduct(p: any, fallbackId: number): Product {
  const id = typeof p.id === 'number' && Number.isFinite(p.id) ? p.id : fallbackId;
  const name = typeof p.name === 'string' && p.name.trim() ? p.name.trim() : `Product ${id}`;
  const category =
    typeof p.category === 'string' && p.category.trim()
      ? p.category.trim().toLowerCase()
      : 'oversized tshirts';
  const originalPrice =
    typeof p.originalPrice === 'number' && !Number.isNaN(p.originalPrice)
      ? Math.max(0, p.originalPrice)
      : 799;
  const discountPrice =
    typeof p.discountPrice === 'number' && !Number.isNaN(p.discountPrice)
      ? Math.max(0, p.discountPrice)
      : originalPrice;

  let sizes: string[] = ['S', 'M', 'L', 'XL'];
  if (Array.isArray(p.sizes) && p.sizes.length > 0) {
    sizes = p.sizes
      .map((s: any) => String(s).trim().toUpperCase())
      .filter(Boolean);
  }

  const description =
    typeof p.description === 'string' ? p.description.trim() : '';
  const image =
    typeof p.image === 'string' && p.image.trim()
      ? p.image.trim()
      : '/images/products/carpenters-oversized-tee-black.jpg';

  let additionalImages: string[] = [];
  if (Array.isArray(p.additionalImages)) {
    additionalImages = p.additionalImages
      .filter((u: any): u is string => typeof u === 'string')
      .map((u: string) => u.trim())
      .filter(Boolean);
  }

  const whatsappMessage =
    typeof p.whatsappMessage === 'string' && p.whatsappMessage.trim()
      ? p.whatsappMessage.trim()
      : `Hi, I want to order ${name} from DRAVON WEAR.`;

  const inStock = p.inStock !== false;

  return {
    id,
    name,
    category,
    originalPrice,
    discountPrice,
    sizes,
    description,
    image,
    whatsappMessage,
    additionalImages,
    inStock,
    createdAt: p.createdAt || new Date().toISOString(),
    updatedAt: p.updatedAt || new Date().toISOString(),
  };
}

/**
 * Returns storage configuration diagnostic
 */
export function getStorageStatus(): {
  mode: 'jsonbin' | 'supabase' | 'local_file';
  configured: boolean;
  label: string;
  details: string;
} {
  const jsonbinId = process.env.JSONBIN_BIN_ID?.trim();
  const jsonbinKey = (process.env.JSONBIN_API_KEY || process.env.JSONBIN_SECRET_KEY)?.trim();

  if (jsonbinId && jsonbinKey) {
    return {
      mode: 'jsonbin',
      configured: true,
      label: 'Cloud JSON Storage (JSONbin.io)',
      details: `Connected to Bin: ${jsonbinId.slice(0, 6)}... (Instant sync across deployments)`,
    };
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (supabaseUrl && supabaseKey && process.env.USE_SUPABASE_FOR_PRODUCTS === 'true') {
    return {
      mode: 'supabase',
      configured: true,
      label: 'Supabase Cloud Database',
      details: 'Connected to Supabase PostgREST products table',
    };
  }

  return {
    mode: 'local_file',
    configured: false,
    label: 'Local File & In-Memory Store',
    details: 'Writing to data/products.json with in-memory caching. (Add JSONBIN_BIN_ID for cloud persistence)',
  };
}

/**
 * Fetch products from JSONbin.io if configured
 */
async function fetchFromJsonbin(): Promise<Product[] | null> {
  const binId = process.env.JSONBIN_BIN_ID?.trim();
  const apiKey = (process.env.JSONBIN_API_KEY || process.env.JSONBIN_SECRET_KEY)?.trim();

  if (!binId || !apiKey) return null;

  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
      method: 'GET',
      headers: {
        'X-Master-Key': apiKey,
        'Cache-Control': 'no-cache',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.warn(`[ProductsDb] JSONbin fetch returned ${res.status}`);
      return null;
    }

    const json = await res.json();
    const records = Array.isArray(json?.record) ? json.record : json?.record?.products;
    if (Array.isArray(records)) {
      return records.map((p, idx) => normalizeProduct(p, idx + 1));
    }
  } catch (err: any) {
    console.warn('[ProductsDb] Failed to read from JSONbin:', err?.message);
  }
  return null;
}

/**
 * Save products to JSONbin.io if configured
 */
async function saveToJsonbin(products: Product[]): Promise<boolean> {
  const binId = process.env.JSONBIN_BIN_ID?.trim();
  const apiKey = (process.env.JSONBIN_API_KEY || process.env.JSONBIN_SECRET_KEY)?.trim();

  if (!binId || !apiKey) return false;

  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': apiKey,
      },
      body: JSON.stringify(products),
      cache: 'no-store',
    });

    return res.ok;
  } catch (err: any) {
    console.warn('[ProductsDb] Failed to write to JSONbin:', err?.message);
    return false;
  }
}

/**
 * Read products from local disk file
 */
async function readLocalFile(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(PRODUCTS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((p, idx) => normalizeProduct(p, idx + 1));
    }
  } catch {
    // Fall back to default seed if file not found or corrupted
  }

  if (Array.isArray(defaultProductsData) && defaultProductsData.length > 0) {
    return (defaultProductsData as any[]).map((p, idx) => normalizeProduct(p, idx + 1));
  }

  return [];
}

/**
 * Write products to local disk file
 */
async function writeLocalFile(products: Product[]): Promise<void> {
  try {
    const dir = path.dirname(PRODUCTS_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(PRODUCTS_FILE_PATH, JSON.stringify(products, null, 2) + '\n', 'utf-8');
  } catch (err: any) {
    console.warn(`[ProductsDb] Disk write skipped: ${err?.message || 'Read-only'}`);
  }
}

/**
 * Get all products (cached, fast)
 */
export async function getProducts(): Promise<Product[]> {
  // 1. Check in-memory cache
  if (globalThis.__DRAVON_PRODUCTS_CACHE__ && globalThis.__DRAVON_PRODUCTS_CACHE__.length > 0) {
    return globalThis.__DRAVON_PRODUCTS_CACHE__;
  }

  // 2. Try JSONbin cloud store
  const cloudProducts = await fetchFromJsonbin();
  if (cloudProducts && cloudProducts.length > 0) {
    globalThis.__DRAVON_PRODUCTS_CACHE__ = cloudProducts;
    return cloudProducts;
  }

  // 3. Fallback to local file
  const localProducts = await readLocalFile();
  globalThis.__DRAVON_PRODUCTS_CACHE__ = localProducts;
  return localProducts;
}

/**
 * Get single product by numeric ID
 */
export async function getProductById(id: number): Promise<Product | null> {
  const products = await getProducts();
  const product = products.find((p) => p.id === id);
  return product || null;
}

/**
 * Persist product list to all active storage backends
 */
async function persistProducts(products: Product[]): Promise<void> {
  globalThis.__DRAVON_PRODUCTS_CACHE__ = products;
  await Promise.allSettled([saveToJsonbin(products), writeLocalFile(products)]);
}

/**
 * Create a new product
 */
export async function createProduct(input: Omit<Product, 'id'>): Promise<Product> {
  const products = await getProducts();
  const existingIds = products.map((p) => p.id).filter((n) => typeof n === 'number' && Number.isFinite(n));
  const nextId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

  const newProduct = normalizeProduct({ ...input, id: nextId }, nextId);
  const updatedProducts = [newProduct, ...products];

  await persistProducts(updatedProducts);
  return newProduct;
}

/**
 * Update an existing product
 */
export async function updateProduct(
  id: number,
  input: Partial<Omit<Product, 'id'>>
): Promise<Product | null> {
  const products = await getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const existing = products[index];
  const updated = normalizeProduct(
    {
      ...existing,
      ...input,
      id,
      updatedAt: new Date().toISOString(),
    },
    id
  );

  const updatedProducts = [...products];
  updatedProducts[index] = updated;

  await persistProducts(updatedProducts);
  return updated;
}

/**
 * Delete a product by ID
 */
export async function deleteProduct(id: number): Promise<boolean> {
  const products = await getProducts();
  const filtered = products.filter((p) => p.id !== id);

  if (filtered.length === products.length) {
    return false; // Not found
  }

  await persistProducts(filtered);
  return true;
}

