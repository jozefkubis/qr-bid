create table private.auction_creation_config (
  singleton boolean primary key default true check (singleton),
  mode text not null check (mode in ('restricted', 'open')),
  clerk_issuer text not null check (clerk_issuer ~ '^https://[a-zA-Z0-9][a-zA-Z0-9.-]*[.][a-zA-Z]{2,}$'),
  operator_clerk_subject text check (operator_clerk_subject ~ '^user_[a-zA-Z0-9]+$'),
  check (mode <> 'restricted' or operator_clerk_subject is not null)
);

alter table private.auction_creation_config enable row level security;
revoke all on private.auction_creation_config from public, anon, authenticated, service_role;

create function private.auction_creation_allowed(p_issuer text, p_subject text)
returns boolean
language sql stable
set search_path = ''
as $$
  select exists (
    select 1
    from private.auction_creation_config as config
    where config.singleton
      and config.clerk_issuer = p_issuer
      and p_subject ~ '^user_[a-zA-Z0-9]+$'
      and (config.mode = 'open' or (
        config.mode = 'restricted' and config.operator_clerk_subject = p_subject
      ))
  );
$$;

revoke all on function private.auction_creation_allowed(text, text) from public, anon, authenticated, service_role;

-- Expose the caller's access decision only. Clerk identity comes from the
-- JWT already verified by Supabase, never from RPC arguments.
create function public.get_auction_creation_access()
returns text
language sql stable security definer
set search_path = ''
as $$
  select case
    when (select auth.jwt() ->> 'role') = 'authenticated'
      and private.auction_creation_allowed(
        (select auth.jwt() ->> 'iss'),
        (select auth.jwt() ->> 'sub')
      )
      then 'allowed'
    when coalesce((select auth.jwt() ->> 'role'), 'anon') = 'anon'
      and exists (select 1 from private.auction_creation_config where singleton and mode = 'open')
      then 'sign_in'
    else 'restricted'
  end;
$$;

revoke all on function public.get_auction_creation_access() from public, anon, authenticated, service_role;
grant execute on function public.get_auction_creation_access() to anon, authenticated;

create policy auctions_early_access_insert
on public.auctions as restrictive for insert to authenticated
with check ((select public.get_auction_creation_access()) = 'allowed');

-- Preserve the existing locked ownership, lifecycle and slot-allocation rules
-- behind a service-only entry point that also checks Early Access for additions.
alter function public.change_owned_auction_photos(uuid, text, text[], text) set schema private;
revoke all on function private.change_owned_auction_photos(uuid, text, text[], text)
  from public, anon, authenticated, service_role;

create function public.change_owned_auction_photos(
  p_auction_id uuid, p_owner_sub text, p_add_paths text[], p_remove_path text, p_clerk_issuer text
)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
begin
  if p_remove_path is null and not private.auction_creation_allowed(p_clerk_issuer, p_owner_sub) then
    return false;
  end if;
  return private.change_owned_auction_photos(p_auction_id, p_owner_sub, p_add_paths, p_remove_path);
end;
$$;

revoke all on function public.change_owned_auction_photos(uuid, text, text[], text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.change_owned_auction_photos(uuid, text, text[], text, text) to service_role;
