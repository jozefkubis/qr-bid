-- Only in an isolated test database with an empty ledger, as migration owner.
begin;
do $$
declare
  rpc constant regprocedure := 'public.consume_worker_request(text,bigint)';
  cleanup constant regprocedure := 'private.cleanup_worker_requests()';
  role_name text;
begin
  if exists (select from private.worker_requests) then
    raise exception 'Expected empty test ledger';
  end if;
  foreach role_name in array array['anon','authenticated','service_role'] loop
    if has_table_privilege(role_name, 'private.worker_requests',
          'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
      or has_function_privilege(role_name, cleanup, 'EXECUTE')
      or has_function_privilege(role_name, rpc, 'EXECUTE') <> (role_name = 'service_role') then
      raise exception 'Unexpected privileges for %', role_name;
    end if;
  end loop;
end
$$;

set local role service_role;
do $$
declare
  id constant text := '11111111-2222-4333-8444-555555555555';
  bad text;
  ts bigint;
  t bigint;
begin
  t := floor(extract(epoch from clock_timestamp()));
  if public.consume_worker_request(id, t) is not true then raise exception 'First use failed'; end if;
  if public.consume_worker_request(id, t + 1) is not false then
    raise exception 'Duplicate failed';
  end if;

  foreach bad in array array[null, '', 'bad', upper(replace(id,'1111','aaaa')),
      replace(id,'4333','5333'), replace(id,'8444','7444')] loop
    begin
      perform public.consume_worker_request(bad, t);
      raise exception 'Accepted invalid UUID';
    exception when invalid_parameter_value then null;
    end;
  end loop;

  -- Retry if a second ticks over while testing the inclusive boundaries.
  for attempt in 1..5 loop
    begin
      t := floor(extract(epoch from clock_timestamp()));
      foreach ts in array array[null::bigint, -1, 9007199254740992, t - 301, t + 31] loop
        begin
          perform public.consume_worker_request(gen_random_uuid()::text, ts);
          raise exception 'Accepted invalid timestamp';
        exception when invalid_parameter_value then null;
        end;
      end loop;
      if public.consume_worker_request(gen_random_uuid()::text, t - 300) is not true
        or public.consume_worker_request(gen_random_uuid()::text, t + 30) is not true then
        raise exception 'Boundary rejected';
      end if;
      exit;
    exception when others then
      if attempt = 5 or floor(extract(epoch from clock_timestamp())) = t then raise; end if;
    end;
  end loop;
end
$$;
reset role;

do $$
declare
  old_id uuid := gen_random_uuid();
  recent_id uuid := gen_random_uuid();
  t timestamptz := clock_timestamp();
begin
  if (select count(*) from private.worker_requests) <> 3 then
    raise exception 'Unexpected ledger size';
  end if;
  insert into private.worker_requests values
    (old_id, t - interval '25 hours', t - interval '1 hour'),
    (recent_id, t - interval '23 hours', t + interval '1 hour');
  if private.cleanup_worker_requests() <> 1 then raise exception 'Wrong cleanup count'; end if;
  if exists (select from private.worker_requests where request_id = old_id)
    or (select count(*) from private.worker_requests) <> 4
    or private.cleanup_worker_requests() <> 0 then
    raise exception 'Retention failed';
  end if;
end
$$;
rollback;
