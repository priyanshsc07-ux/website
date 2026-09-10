-- UTR is collected for the manual UPI-payment verification flow.
alter table public.orders
  add column if not exists utr_number text;

alter table public.orders
  drop constraint if exists orders_utr_number_format_check;

alter table public.orders
  add constraint orders_utr_number_format_check
  check (utr_number is null or utr_number ~ '^\d{12}$');

create unique index if not exists orders_utr_number_unique_idx
  on public.orders (utr_number)
  where utr_number is not null;
