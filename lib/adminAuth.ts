/**
 * Secure Admin Authentication for DRAVON WEAR
 * Uses Web Crypto HMAC-SHA256 for signed session tokens compatible with Node.js and Next.js Edge Middleware.
 */

export const AUTH_COOKIE_NAME = 'dravon_admin_session';
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function getAdminCredentials() {
  const username = process.env.ADMIN_USERNAME?.trim() || 'Priyansh';
  const password = process.env.ADMIN_PASSWORD?.trim() || 'Priyansh@2006';
  const secret =
    process.env.ADMIN_SECRET?.trim() ||
    process.env.ADMIN_JWT_SECRET?.trim() ||
    'dravon-wear-admin-session-secret-salt-2026';

  return { username, password, secret };
}

/**
 * Generates an HMAC-SHA256 signature for a given string
 */
async function generateSignature(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  const hashArray = Array.from(new Uint8Array(signatureBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Creates a signed session token: `${username}.${timestamp}.${signature}`
 */
export async function createSessionToken(username: string): Promise<string> {
  const { secret } = getAdminCredentials();
  const timestamp = Date.now().toString();
  const payload = `${username}:${timestamp}`;
  const signature = await generateSignature(payload, secret);
  return `${username}.${timestamp}.${signature}`;
}

/**
 * Validates a signed session token and checks expiration
 */
export async function verifySessionToken(
  token: string | null | undefined
): Promise<{ valid: boolean; username?: string }> {
  if (!token || typeof token !== 'string') {
    return { valid: false };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { valid: false };
  }

  const [username, timestampStr, signature] = parts;
  const timestamp = parseInt(timestampStr, 10);
  if (Number.isNaN(timestamp)) {
    return { valid: false };
  }

  // Check expiration (7 days)
  if (Date.now() - timestamp > SESSION_MAX_AGE_MS || timestamp > Date.now() + 60000) {
    return { valid: false };
  }

  const { secret, username: expectedUsername } = getAdminCredentials();
  if (username !== expectedUsername) {
    return { valid: false };
  }

  const payload = `${username}:${timestampStr}`;
  const expectedSignature = await generateSignature(payload, secret);

  if (signature !== expectedSignature) {
    return { valid: false };
  }

  return { valid: true, username };
}

