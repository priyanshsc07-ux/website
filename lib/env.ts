/**
 * Environment configuration and diagnostics for DRAVON WEAR
 */

export interface EnvStatus {
  isSupabaseConfigured: boolean;
  isWhatsAppConfigured: boolean;
  upiMerchantVpa: string;
  upiMerchantName: string;
  missingOptionalKeys: string[];
}

export function checkServerEnvironment(): EnvStatus {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  const isSupabaseConfigured = Boolean(supabaseUrl && supabaseSecretKey);

  const whatsappToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const whatsappPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const isWhatsAppConfigured = Boolean(whatsappToken && whatsappPhoneId);

  const upiMerchantVpa = process.env.UPI_MERCHANT_VPA?.trim() || '7559421641@ybl';
  const upiMerchantName = process.env.UPI_MERCHANT_NAME?.trim() || 'DRAVON WEAR';

  const missingOptionalKeys: string[] = [];
  if (!supabaseUrl) missingOptionalKeys.push('SUPABASE_URL');
  if (!supabaseSecretKey) missingOptionalKeys.push('SUPABASE_SECRET_KEY');
  if (!process.env.UPI_MERCHANT_VPA) missingOptionalKeys.push('UPI_MERCHANT_VPA');
  if (!whatsappToken) missingOptionalKeys.push('WHATSAPP_ACCESS_TOKEN');

  return {
    isSupabaseConfigured,
    isWhatsAppConfigured,
    upiMerchantVpa,
    upiMerchantName,
    missingOptionalKeys,
  };
}

let hasLoggedEnvStatus = false;

export function logServerEnvStatus(): void {
  if (hasLoggedEnvStatus) return;
  hasLoggedEnvStatus = true;

  const status = checkServerEnvironment();
  console.log('[DRAVON WEAR Server Environment]');
  console.log(' • UPI Merchant VPA:', status.upiMerchantVpa);
  console.log(' • UPI Merchant Name:', status.upiMerchantName);
  console.log(' • Supabase Database:', status.isSupabaseConfigured ? '✓ Configured' : '○ Not configured (using local / in-memory file fallback)');
  console.log(' • WhatsApp Cloud API:', status.isWhatsAppConfigured ? '✓ Configured' : '○ Not configured (using direct WhatsApp link flow)');
  if (status.missingOptionalKeys.length > 0) {
    console.log(' • Optional missing .env keys:', status.missingOptionalKeys.join(', '));
  }
}

