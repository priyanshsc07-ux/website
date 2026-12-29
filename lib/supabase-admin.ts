/**
 * Server-only Supabase access through PostgREST.
 *
 * Keep this module out of client components. SUPABASE_SECRET_KEY is a service
 * role/secret credential and must never be sent to a browser.
 */

import type { SupabaseOrderRow } from '@/lib/orders';

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!url || !secretKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be configured on the server.');
  }

  return {
    restUrl: `${url.replace(/\/$/, '')}/rest/v1`,
    secretKey,
  };
}

function headers(secretKey: string, prefer?: string): HeadersInit {
  return {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
    'Content-Type': 'application/json',
    ...(prefer ? { Prefer: prefer } : {}),
  };
}

async function readError(response: Response) {
  const body = await response.text();
  return body || response.statusText || `Supabase request failed (${response.status}).`;
}

export async function insertSupabaseOrder(order: Omit<SupabaseOrderRow, 'id' | 'created_at' | 'updated_at'>) {
  const { restUrl, secretKey } = getSupabaseConfig();
  const response = await fetch(`${restUrl}/orders`, {
    method: 'POST',
    headers: headers(secretKey, 'return=representation'),
    body: JSON.stringify(order),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to insert order: ${await readError(response)}`);
  }

  const rows = (await response.json()) as SupabaseOrderRow[];
  const created = rows[0];
  if (!created) throw new Error('Supabase returned no order after insert.');
  return created;
}

export async function findSupabaseOrderByPublicId(publicOrderId: string) {
  const { restUrl, secretKey } = getSupabaseConfig();
  const query = new URLSearchParams({
    public_order_id: `eq.${publicOrderId}`,
    select: '*',
    limit: '1',
  });
  const response = await fetch(`${restUrl}/orders?${query.toString()}`, {
    method: 'GET',
    headers: headers(secretKey),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to read order: ${await readError(response)}`);
  }

  const rows = (await response.json()) as SupabaseOrderRow[];
  return rows[0] ?? null;
}

export async function findSupabaseOrderBySubmissionReference(reference: string) {
  const { restUrl, secretKey } = getSupabaseConfig();
  const query = new URLSearchParams({
    submission_reference: `eq.${reference}`,
    select: '*',
    limit: '1',
  });
  const response = await fetch(`${restUrl}/orders?${query.toString()}`, {
    method: 'GET',
    headers: headers(secretKey),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to read order by submission reference: ${await readError(response)}`);
  }

  const rows = (await response.json()) as SupabaseOrderRow[];
  return rows[0] ?? null;
}

export async function submitSupabasePaymentVerification(publicOrderId: string, utrNumber: string) {
  const { restUrl, secretKey } = getSupabaseConfig();
  const query = new URLSearchParams({
    public_order_id: `eq.${publicOrderId}`,
    order_status: 'eq.PAYMENT_PENDING',
    select: '*',
  });
  const response = await fetch(`${restUrl}/orders?${query.toString()}`, {
    method: 'PATCH',
    headers: headers(secretKey, 'return=representation'),
    body: JSON.stringify({
      utr_number: utrNumber,
      order_status: 'PAYMENT_VERIFICATION_PENDING',
      payment_status: 'VERIFICATION_PENDING',
      payment_submitted_at: new Date().toISOString(),
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to submit payment verification: ${await readError(response)}`);
  }

  const rows = (await response.json()) as SupabaseOrderRow[];
  return rows[0] ?? null;
}

export async function claimSupabaseWhatsAppNotification(publicOrderId: string) {
  const { restUrl, secretKey } = getSupabaseConfig();
  const query = new URLSearchParams({
    public_order_id: `eq.${publicOrderId}`,
    whatsapp_notification_status: 'eq.PENDING',
    select: '*',
  });
  const response = await fetch(`${restUrl}/orders?${query.toString()}`, {
    method: 'PATCH',
    headers: headers(secretKey, 'return=representation'),
    body: JSON.stringify({ whatsapp_notification_status: 'SENDING', whatsapp_notification_error: null }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to claim WhatsApp notification: ${await readError(response)}`);
  }
  const rows = (await response.json()) as SupabaseOrderRow[];
  return rows[0] ?? null;
}

export async function markSupabaseWhatsAppNotificationSent(publicOrderId: string) {
  const { restUrl, secretKey } = getSupabaseConfig();
  const query = new URLSearchParams({
    public_order_id: `eq.${publicOrderId}`,
    whatsapp_notification_status: 'eq.SENDING',
    select: '*',
  });
  const response = await fetch(`${restUrl}/orders?${query.toString()}`, {
    method: 'PATCH',
    headers: headers(secretKey, 'return=representation'),
    body: JSON.stringify({
      whatsapp_notification_status: 'SENT',
      whatsapp_notification_sent_at: new Date().toISOString(),
      whatsapp_notification_error: null,
    }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Unable to record WhatsApp notification: ${await readError(response)}`);
  const rows = (await response.json()) as SupabaseOrderRow[];
  return rows[0] ?? null;
}

export async function markSupabaseWhatsAppNotificationFailed(publicOrderId: string, errorMessage: string) {
  const { restUrl, secretKey } = getSupabaseConfig();
  const query = new URLSearchParams({
    public_order_id: `eq.${publicOrderId}`,
    whatsapp_notification_status: 'eq.SENDING',
    select: '*',
  });
  const response = await fetch(`${restUrl}/orders?${query.toString()}`, {
    method: 'PATCH',
    headers: headers(secretKey, 'return=representation'),
    body: JSON.stringify({
      whatsapp_notification_status: 'FAILED',
      whatsapp_notification_error: errorMessage.slice(0, 500),
    }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Unable to record WhatsApp failure: ${await readError(response)}`);
  const rows = (await response.json()) as SupabaseOrderRow[];
  return rows[0] ?? null;
}

export type SupabaseProductGalleryRow = {
  product_id: string;
  images: string[];
  updated_at?: string;
};

function normalizeGalleryUrls(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((u): u is string => typeof u === 'string')
    .map((u) => u.trim())
    .filter(Boolean);
}

export async function getSupabaseProductGalleries(): Promise<Record<string, string[]>> {
  const { restUrl, secretKey } = getSupabaseConfig();
  const query = new URLSearchParams({
    select: 'product_id,images',
  });
  const response = await fetch(`${restUrl}/product_gallery?${query.toString()}`, {
    method: 'GET',
    headers: headers(secretKey),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to read product gallery: ${await readError(response)}`);
  }

  const rows = (await response.json()) as SupabaseProductGalleryRow[];
  const map: Record<string, string[]> = {};
  for (const row of rows) {
    const key = String(row.product_id ?? '').trim();
    if (!key) continue;
    map[key] = normalizeGalleryUrls(row.images);
  }
  return map;
}

export async function getSupabaseProductGalleryById(productId: string): Promise<string[]> {
  const { restUrl, secretKey } = getSupabaseConfig();
  const normalizedId = String(productId).trim();
  const query = new URLSearchParams({
    product_id: `eq.${normalizedId}`,
    select: 'product_id,images',
    limit: '1',
  });
  const response = await fetch(`${restUrl}/product_gallery?${query.toString()}`, {
    method: 'GET',
    headers: headers(secretKey),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to read product gallery for ${normalizedId}: ${await readError(response)}`);
  }

  const rows = (await response.json()) as SupabaseProductGalleryRow[];
  return rows[0] ? normalizeGalleryUrls(rows[0].images) : [];
}

export async function upsertSupabaseProductGallery(
  productId: string,
  images: string[]
): Promise<SupabaseProductGalleryRow> {
  const { restUrl, secretKey } = getSupabaseConfig();
  const normalizedId = String(productId).trim();
  const normalizedImages = normalizeGalleryUrls(images);

  const query = new URLSearchParams({
    on_conflict: 'product_id',
  });
  const response = await fetch(`${restUrl}/product_gallery?${query.toString()}`, {
    method: 'POST',
    headers: headers(secretKey, 'resolution=merge-duplicates,return=representation'),
    body: JSON.stringify({
      product_id: normalizedId,
      images: normalizedImages,
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Unable to save product gallery: ${await readError(response)}`);
  }

  const rows = (await response.json()) as SupabaseProductGalleryRow[];
  const saved = rows[0];
  if (!saved) {
    throw new Error('Supabase returned no row after saving product gallery.');
  }

  return {
    product_id: String(saved.product_id),
    images: normalizeGalleryUrls(saved.images),
    updated_at: saved.updated_at,
  };
}
