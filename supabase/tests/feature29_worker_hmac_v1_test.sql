-- Local isolated database only. Run after the migration, as its owner.
do $test$
declare
  fn constant regprocedure := 'private.sign_worker_hmac_v1(text,bigint,uuid)';
  k constant text := 'synthetic-test-key';
  t constant bigint := 1797595200;
  id constant uuid := '11111111-2222-4333-8444-555555555555';
  expected constant bytea := decode('4ea45a46f180131096334407a0e576c38f9d59e5e92c6c3ec51e95fe2b7e34b8', 'hex');
  started bigint := floor(extract(epoch from clock_timestamp()));
  r record;
begin
  if exists (
    select 1 from pg_proc p
    cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
    where p.oid = fn and (p.prosecdef or a.grantee <> p.proowner)
  ) or has_function_privilege('anon', fn, 'EXECUTE')
    or has_function_privilege('authenticated', fn, 'EXECUTE')
    or has_function_privilege('service_role', fn, 'EXECUTE') then
    raise exception 'Unexpected signer privileges';
  end if;

  select * into strict r from private.sign_worker_hmac_v1(k, t, id);
  if r.worker_timestamp is distinct from t::text or r.request_id is distinct from id::text
    or r.signature is distinct from 'v1=' || encode(expected, 'hex')
    or decode(substr(r.signature, 4), 'hex') is distinct from expected then
    raise exception 'Reference vector mismatch';
  end if;

  select * into strict r from private.sign_worker_hmac_v1(' skúška ', t, id);
  if r.signature is distinct from 'v1=a06c2a885455ffcc76beeb218b984352c5828b4aeafa732df0bde27c04cedf70' then
    raise exception 'Node UTF-8 vector mismatch';
  end if;

  if exists (select from private.sign_worker_hmac_v1(null))
    or exists (select from private.sign_worker_hmac_v1(''))
    or exists (select from private.sign_worker_hmac_v1(U&'\FEFF\0020\0009'))
    or exists (select from private.sign_worker_hmac_v1(k, -1))
    or exists (select from private.sign_worker_hmac_v1(k, 9007199254740992))
    or exists (select from private.sign_worker_hmac_v1(k, t, '11111111-2222-1333-8444-555555555555'))
    or exists (select from private.sign_worker_hmac_v1(k, t, '11111111-2222-4333-7444-555555555555')) then
    raise exception 'Invalid input accepted';
  end if;

  select * into strict r from private.sign_worker_hmac_v1(k);
  if r.worker_timestamp::bigint not between started and floor(extract(epoch from clock_timestamp()))
    or r.request_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or r.signature !~ '^v1=[0-9a-f]{64}$' then
    raise exception 'Invalid generated headers';
  end if;
end
$test$;
