-- Durable, idempotent tracking for merchant WhatsApp notifications.
alter table public.orders
  add column if not exists whatsapp_notification_sent_at timestamptz,
  add column if not exists whatsapp_notification_error text;

-- SENDING is claimed atomically before the network request so repeated customer
-- clicks cannot create concurrent duplicate sends.
alter table public.orders
  drop constraint if exists orders_whatsapp_notification_status_check;

alter table public.orders
  add constraint orders_whatsapp_notification_status_check check (
    whatsapp_notification_status in ('PENDING', 'SENDING', 'SENT', 'FAILED')
  );
