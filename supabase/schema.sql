-- Run this SQL in Supabase Dashboard > SQL Editor.
-- Orders are written only by the Edge Function using the server-side service role key.
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  notes text,
  items jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- No public SELECT/INSERT policies are created intentionally.
-- The Edge Function uses SUPABASE_SERVICE_ROLE_KEY securely on the server.

-- The Edge Function uses the service role for order inserts.
GRANT SELECT, INSERT ON TABLE public.orders TO service_role;
