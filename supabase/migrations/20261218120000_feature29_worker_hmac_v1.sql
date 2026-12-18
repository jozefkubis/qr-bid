-- Fail closed without installing, relocating or granting access to extensions.
do $check$
begin
  if not exists (
    select 1
    from pg_catalog.pg_extension e
    join pg_catalog.pg_depend d on d.refobjid = e.oid
    where e.extname = 'pgcrypto'
      and e.extnamespace = 'extensions'::regnamespace
      and d.refclassid = 'pg_catalog.pg_extension'::regclass
      and d.classid = 'pg_catalog.pg_proc'::regclass
      and d.deptype = 'e'
      and d.objid = pg_catalog.to_regprocedure('extensions.hmac(bytea,bytea,text)')
  ) then
    raise exception 'Expected pgcrypto HMAC in extensions';
  end if;
end
$check$;

-- Defaults are evaluated once per call. Explicit inputs allow deterministic tests.
-- Invalid inputs yield no row. Only the fixed worker request can be signed.
create function private.sign_worker_hmac_v1(
  p_secret text,
  p_seconds bigint default pg_catalog.floor(extract(epoch from pg_catalog.clock_timestamp()))::bigint,
  p_request_id uuid default pg_catalog.gen_random_uuid()
)
returns table (worker_timestamp text, request_id text, signature text)
language sql
security invoker
set search_path = ''
as $sign$
  select p_seconds::text, p_request_id::text,
    'v1=' || pg_catalog.encode(extensions.hmac(
      pg_catalog.convert_to(
        E'v1\nPOST\n/api/internal/auction-finalization\n' ||
        p_seconds::text || E'\n' || p_request_id::text || E'\n{}', 'UTF8'),
      pg_catalog.convert_to(p_secret, 'UTF8'), 'sha256'::text
    ), 'hex')
  where p_seconds between 0 and 9007199254740991
    and p_request_id::text collate "C" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    -- ECMAScript trim whitespace, used only for validation.
    and pg_catalog.btrim(p_secret,
      U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF'
    ) <> '';
$sign$;

revoke all on function private.sign_worker_hmac_v1(text, bigint, uuid)
  from public, anon, authenticated, service_role;
