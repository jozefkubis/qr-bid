create table private.worker_requests (
  request_id uuid primary key,
  accepted_at timestamptz not null,
  expires_at timestamptz not null,
  constraint worker_request_retention check (expires_at - accepted_at = interval '24 hours')
);

create index worker_requests_expiry_idx on private.worker_requests (expires_at);
alter table private.worker_requests enable row level security;
revoke all on private.worker_requests from public, anon, authenticated, service_role;

-- Data API entry point for the server only, after HMAC verification.
-- Definer rights allow one constrained insert without granting table access.
create function public.consume_worker_request(p_request_id text, p_seconds bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  received timestamptz := pg_catalog.clock_timestamp();
  seconds_now bigint := pg_catalog.floor(extract(epoch from received))::bigint;
  accepted boolean;
begin
  if p_request_id is null or p_request_id collate "C" !~
      '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_seconds is null or p_seconds not between 0 and 9007199254740991
    or p_seconds not between seconds_now - 300 and seconds_now + 30 then
    raise exception 'Invalid worker request' using errcode = '22023';
  end if;

  insert into private.worker_requests (request_id, accepted_at, expires_at)
  values (p_request_id::uuid, received, received + interval '24 hours')
  on conflict (request_id) do nothing
  returning true into accepted;

  -- A competing transaction may have held the unique key until rollback.
  if accepted and p_seconds < pg_catalog.floor(extract(epoch from pg_catalog.clock_timestamp())) - 300 then
    raise exception 'Expired worker request' using errcode = '22023';
  end if;
  return coalesce(accepted, false);
end
$$;

revoke all on function public.consume_worker_request(text, bigint)
  from public, anon, authenticated, service_role;
grant execute on function public.consume_worker_request(text, bigint) to service_role;

-- Owner maintenance only. No schedule is installed.
create function private.cleanup_worker_requests()
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  removed bigint;
  cutoff timestamptz := pg_catalog.clock_timestamp();
begin
  delete from private.worker_requests where expires_at <= cutoff;
  get diagnostics removed = row_count;
  return removed;
end
$$;

revoke all on function private.cleanup_worker_requests()
  from public, anon, authenticated, service_role;
