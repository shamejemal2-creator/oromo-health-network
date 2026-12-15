-- Oromo Health donation records
-- Run this once in Supabase SQL Editor.
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  merchant_reference text not null unique,
  donor_name text not null,
  donor_email text not null,
  amount_etb numeric(12,2) not null check (amount_etb > 0),
  currency text not null default 'ETB' check (currency = 'ETB'),
  status text not null default 'pending' check (status in ('pending','paid','failed')),
  chapa_checkout_url text,
  chapa_reference text,
  payment_method text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.donations enable row level security;
-- No anon/authenticated policies: donation records are private.
-- The Edge Function uses the server-side service role key to write and verify records.
