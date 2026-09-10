-- DRAVON WEAR order foundation.
-- Apply this migration to the production Supabase project before using the
-- server-side order repository.

create extension if not exists pgcrypto;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  public_order_id text not null,
  customer_name text not null,
  mobile text not null,
  address text not null,
  pincode text not null,
  city text not null,
  state text not null,
  product_id integer not null,
  product_name text not null,
  size text not null,
  quantity integer not null check (quantity > 0 and quantity <= 100),
  unit_amount numeric(12, 2) not null check (unit_amount >= 0),
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  payment_method text not null check (
    payment_method in ('phonepe', 'google-pay', 'whatsapp-payment', 'other-upi-app')
  ),
  payment_status text not null default 'PENDING' check (
    payment_status in ('PENDING', 'VERIFICATION_PENDING', 'PAID', 'REJECTED')
  ),
  order_status text not null default 'PAYMENT_PENDING' check (
    order_status in (
      'PAYMENT_PENDING',
      'PAYMENT_VERIFICATION_PENDING',
      'PAID',
      'PAYMENT_REJECTED',
      'CANCELLED'
    )
  ),
  payment_submitted_at timestamptz,
  merchant_decision_at timestamptz,
  rejection_reason text,
  whatsapp_notification_status text not null default 'PENDING' check (
    whatsapp_notification_status in ('PENDING', 'SENT', 'FAILED')
  ),
  submission_reference text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint orders_public_order_id_key unique (public_order_id),
  constraint orders_submission_reference_key unique (submission_reference)
);

create index if not exists orders_order_status_idx
  on public.orders (order_status);

create index if not exists orders_payment_status_idx
  on public.orders (payment_status);

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);

create or replace function public.set_orders_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_orders_updated_at();

-- The server uses the Supabase secret key and is the only intended writer.
alter table public.orders enable row level security;
