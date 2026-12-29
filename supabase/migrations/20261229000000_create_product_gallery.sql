-- DRAVON WEAR product gallery storage (replaces local data/product-gallery.json).
-- Run this query in your Supabase SQL Editor before deploying.

create table if not exists public.product_gallery (
  product_id text primary key,
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.set_product_gallery_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists product_gallery_set_updated_at on public.product_gallery;
create trigger product_gallery_set_updated_at
before update on public.product_gallery
for each row execute function public.set_product_gallery_updated_at();

-- Enable RLS: writes and direct reads use the server-only SUPABASE_SECRET_KEY.
alter table public.product_gallery enable row level security;
