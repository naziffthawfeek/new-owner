-- Preparation migration for atomic invitation claims.
-- This migration is review-only and must not be executed against Supabase.

alter table public.invitation_operations
  add column if not exists attempt_id uuid;

update public.invitation_operations
set attempt_id = gen_random_uuid()
where attempt_id is null;

alter table public.invitation_operations
  alter column attempt_id set not null,
  alter column attempt_id set default gen_random_uuid();

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'invitation_operations_attempt_id_key'
      and conrelid = 'public.invitation_operations'::regclass
  ) then
    alter table public.invitation_operations
      add constraint invitation_operations_attempt_id_key unique (attempt_id);
  end if;
end;
$$;

drop index if exists public.invitation_operations_invitation_key_unique;
create unique index invitation_operations_invitation_key_unique
  on public.invitation_operations (caller_id, idempotency_key);

drop index if exists public.invitation_operations_active_email_unique;
create unique index invitation_operations_active_email_unique
  on public.invitation_operations (email)
  where status = 'in_progress';

drop function if exists public.begin_invitation_operation(uuid, text, text, integer);
drop function if exists public.complete_invitation_operation(uuid, text, text, integer, jsonb);

create or replace function public.begin_invitation_operation(
  p_caller_id uuid,
  p_idempotency_key text,
  p_email text,
  p_attempt_id uuid,
  p_ttl_seconds integer default 86400
)
returns table(
  outcome text,
  attempt_id uuid,
  response_status integer,
  response_body jsonb
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_email text := lower(trim(coalesce(p_email, '')));
  v_expiry timestamptz;
  v_existing record;
begin
  if p_caller_id is null
     or p_attempt_id is null
     or p_idempotency_key is null
     or length(p_idempotency_key) < 16
     or length(p_idempotency_key) > 128
     or p_idempotency_key !~ '^[A-Za-z0-9_-]+$'
     or v_email = ''
     or p_ttl_seconds < 60 then
    return query select 'invalid'::text, p_attempt_id, null::integer, null::jsonb;
    return;
  end if;

  v_expiry := v_now + make_interval(secs => p_ttl_seconds);

  perform pg_advisory_xact_lock(
    hashtextextended(p_caller_id::text || ':' || p_idempotency_key, 0)
  );

  select *
  into v_existing
  from public.invitation_operations existing
  where existing.caller_id = p_caller_id
    and existing.idempotency_key = p_idempotency_key
  for update;

  if found then
    if v_existing.email <> v_email then
      return query select 'conflict'::text, v_existing.attempt_id,
                        v_existing.response_status, v_existing.response_body;
      return;
    end if;

    if v_existing.status = 'completed' and v_existing.expires_at > v_now then
      return query select 'completed'::text, v_existing.attempt_id,
                        v_existing.response_status, v_existing.response_body;
      return;
    end if;

    if v_existing.status = 'in_progress' and v_existing.expires_at > v_now then
      return query select 'in_progress'::text, v_existing.attempt_id,
                        v_existing.response_status, v_existing.response_body;
      return;
    end if;

    update public.invitation_operations existing
    set attempt_id = p_attempt_id,
        status = 'in_progress',
        response_status = null,
        response_body = null,
        expires_at = v_expiry,
        updated_at = v_now
    where existing.caller_id = p_caller_id
      and existing.idempotency_key = p_idempotency_key
      and existing.email = v_email;

    return query select 'claimed'::text, p_attempt_id, null::integer, null::jsonb;
    return;
  end if;

  if exists (
    select 1
    from public.invitation_operations active
    where active.email = v_email
      and active.status = 'in_progress'
      and active.expires_at > v_now
  ) then
    return query select 'email_in_progress'::text, null::uuid,
                      null::integer, null::jsonb;
    return;
  end if;

  begin
    insert into public.invitation_operations (
      caller_id,
      idempotency_key,
      email,
      attempt_id,
      status,
      expires_at,
      created_at,
      updated_at
    )
    values (
      p_caller_id,
      p_idempotency_key,
      v_email,
      p_attempt_id,
      'in_progress',
      v_expiry,
      v_now,
      v_now
    );
  exception when unique_violation then
    return query select 'conflict'::text, null::uuid,
                      null::integer, null::jsonb;
    return;
  end;

  return query select 'claimed'::text, p_attempt_id, null::integer, null::jsonb;
end;
$$;

create or replace function public.complete_invitation_operation(
  p_caller_id uuid,
  p_attempt_id uuid,
  p_idempotency_key text,
  p_email text,
  p_response_status integer,
  p_response_body jsonb
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
begin
  if p_caller_id is null
     or p_attempt_id is null
     or p_idempotency_key is null
     or p_response_status is null
     or v_email = '' then
    return false;
  end if;

  update public.invitation_operations operation
  set status =
        case
          when p_response_status between 200 and 499 then 'completed'
          else 'failed'
        end,
      response_status = p_response_status,
      response_body =
        case
          when p_response_status between 200 and 499 then p_response_body
          else jsonb_build_object('status', 'failed')
        end,
      updated_at = clock_timestamp()
  where operation.caller_id = p_caller_id
    and operation.attempt_id = p_attempt_id
    and operation.idempotency_key = p_idempotency_key
    and operation.email = v_email
    and operation.status = 'in_progress';

  return found;
end;
$$;

revoke all on function public.begin_invitation_operation(uuid, text, text, uuid, integer)
  from public, anon, authenticated;
revoke all on function public.complete_invitation_operation(uuid, uuid, text, text, integer, jsonb)
  from public, anon, authenticated;

grant execute on function public.begin_invitation_operation(uuid, text, text, uuid, integer)
  to service_role;
grant execute on function public.complete_invitation_operation(uuid, uuid, text, text, integer, jsonb)
  to service_role;
