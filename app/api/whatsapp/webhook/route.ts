import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Confirms ownership of this endpoint when Meta registers the WhatsApp webhook.
 */
export function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const mode = searchParams.get('hub.mode');
  const verifyToken = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (
    mode === 'subscribe' &&
    verifyToken === process.env.WHATSAPP_VERIFY_TOKEN &&
    challenge !== null
  ) {
    return new Response(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  return new Response('Forbidden', { status: 403 });
}

/**
 * Receives WhatsApp Cloud API status and message events. Event processing can be
 * added here later; acknowledging immediately prevents Meta from retrying a
 * successfully delivered webhook.
 */
export async function POST(request: NextRequest) {
  try {
    const payload: unknown = await request.json();

    if (process.env.NODE_ENV === 'development') {
      console.info('WhatsApp webhook event received', payload);
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('WhatsApp webhook received invalid JSON', error);
    }
  }

  return new Response('EVENT_RECEIVED', { status: 200 });
}
