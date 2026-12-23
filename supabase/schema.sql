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


-- Server-side order rate limiting (5 accepted attempts per IP per 10 minutes).
-- The Edge Function stores only a salted SHA-256 hash, never the raw IP address.
create table if not exists public.order_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0)
);

alter table public.order_rate_limits enable row level security;
revoke all on table public.order_rate_limits from anon, authenticated;
revoke all on table public.order_rate_limits from anon, authenticated, service_role;

create or replace function public.consume_order_rate_limit(
  p_ip_hash text,
  p_limit integer default 5,
  p_window_seconds integer default 600
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64
     or p_limit < 1 or p_limit > 100
     or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'Invalid rate-limit parameters';
  end if;

  insert into public.order_rate_limits (ip_hash, window_started_at, request_count)
  values (p_ip_hash, now(), 1)
  on conflict (ip_hash) do update
    set window_started_at = case
          when public.order_rate_limits.window_started_at
               <= now() - make_interval(secs => p_window_seconds)
          then now()
          else public.order_rate_limits.window_started_at
        end,
        request_count = case
          when public.order_rate_limits.window_started_at
               <= now() - make_interval(secs => p_window_seconds)
          then 1
          else public.order_rate_limits.request_count + 1
        end
  returning request_count into v_count;

  -- Keep the table compact by removing old inactive IP hashes.
  delete from public.order_rate_limits
  where window_started_at < now() - interval '1 day';

  return v_count <= p_limit;
end;
$$;

revoke all on function public.consume_order_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_order_rate_limit(text, integer, integer)
  to service_role;
