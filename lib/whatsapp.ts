/** Server-only WhatsApp Cloud API sender. Never import this module from a client component. */

import type { SupabaseOrderRow } from '@/lib/orders';

type WhatsAppConfig = {
  accessToken: string;
  phoneNumberId: string;
  merchantPhoneNumber: string;
  graphApiVersion: string;
  templateName: string;
  templateLanguage: string;
};

function getConfig(): WhatsAppConfig {
  const values = {
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN?.trim(),
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID?.trim(),
    merchantPhoneNumber: process.env.WHATSAPP_MERCHANT_PHONE_NUMBER?.replace(/\D/g, ''),
    graphApiVersion: process.env.WHATSAPP_GRAPH_API_VERSION?.trim(),
    templateName: process.env.WHATSAPP_NOTIFICATION_TEMPLATE_NAME?.trim(),
    templateLanguage: process.env.WHATSAPP_NOTIFICATION_TEMPLATE_LANGUAGE?.trim() || 'en_US',
  };

  const missing = Object.entries(values)
    .filter(([key, value]) => key !== 'templateLanguage' && !value)
    .map(([key]) => key);
  if (missing.length) {
    throw new Error(`WhatsApp server configuration is incomplete: ${missing.join(', ')}`);
  }

  return values as WhatsAppConfig;
}

function parameter(text: string) {
  return { type: 'text', text };
}

function formatAmount(amount: number) {
  return `₹${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function notificationParameters(order: SupabaseOrderRow) {
  return [
    parameter('DRAVON WEAR'),
    parameter(order.public_order_id),
    parameter(order.customer_name),
    parameter(order.mobile),
    parameter(order.address),
    parameter(order.product_name),
    parameter(order.size),
    parameter(String(order.quantity)),
    parameter(formatAmount(order.total_amount)),
    parameter('PAYMENT VERIFICATION PENDING'),
  ];
}

export async function sendMerchantOrderVerificationNotification(order: SupabaseOrderRow) {
  const config = getConfig();
  const endpoint = `https://graph.facebook.com/${encodeURIComponent(config.graphApiVersion)}/${encodeURIComponent(config.phoneNumberId)}/messages`;
  const body = {
    messaging_product: 'whatsapp',
    to: config.merchantPhoneNumber,
    type: 'template',
    template: {
      name: config.templateName,
      language: { code: config.templateLanguage },
      components: [{ type: 'body', parameters: notificationParameters(order) }],
    },
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!response.ok) {
    // Do not include response bodies: Meta errors can contain sensitive request
    // context, and access tokens must never appear in logs.
    throw new Error(`WhatsApp Graph API request failed with HTTP ${response.status}.`);
  }

  return (await response.json()) as { messages?: Array<{ id?: string }> };
}
