-- Preparation migration for secure account invitations.
-- Do not execute against Supabase until separately approved.

create table if not exists public.invitation_rate_limits (
  caller_id uuid primary key,
  window_started_at timestamptz not null,
  window_end_at timestamptz not null,
  window_count integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.invitation_operations (
  caller_id uuid not null,
  idempotency_key text not null,
  email text not null,
  status text not null,
  response_status integer,
  response_body jsonb,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (caller_id, idempotency_key, email),
  constraint invitation_operations_status_check
    check (status in ('in_progress', 'completed', 'failed'))
);

create index if not exists invitation_operations_expiry_idx
  on public.invitation_operations (expires_at);

alter table public.invitation_rate_limits enable row level security;
alter table public.invitation_operations enable row level security;

revoke all on public.invitation_rate_limits from anon, authenticated;
revoke all on public.invitation_operations from anon, authenticated;

create or replace function public.consume_invitation_rate_limit(
  p_caller_id uuid,
  p_limit integer default 5,
  p_window_seconds integer default 600
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_now timestamptz := now();
  v_allowed boolean;
begin
  if p_caller_id is null or p_limit < 1 or p_window_seconds < 1 then
    return false;
  end if;

  insert into public.invitation_rate_limits (
    caller_id, window_started_at, window_end_at, window_count, updated_at
  )
  values (p_caller_id, v_now, v_now + make_interval(secs => p_window_seconds), 1, v_now)
  on conflict (caller_id) do update
  set window_count =
        case
          when public.invitation_rate_limits.window_end_at <= v_now then 1
          else public.invitation_rate_limits.window_count + 1
        end,
      window_started_at =
        case
          when public.invitation_rate_limits.window_end_at <= v_now then v_now
          else public.invitation_rate_limits.window_started_at
        end,
      window_end_at =
        case
          when public.invitation_rate_limits.window_end_at <= v_now
            then v_now + make_interval(secs => p_window_seconds)
          else public.invitation_rate_limits.window_end_at
        end,
      updated_at = v_now
  returning window_count <= p_limit into v_allowed;

  return v_allowed;
end;
$$;

create or replace function public.begin_invitation_operation(
  p_caller_id uuid,
  p_idempotency_key text,
  p_email text,
  p_ttl_seconds integer default 86400
)
returns table(status text, response_status integer, response_body jsonb)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_now timestamptz := now();
  v_expiry timestamptz := v_now + make_interval(secs => p_ttl_seconds);
begin
  if p_caller_id is null
     or p_idempotency_key is null
     or length(p_idempotency_key) < 16
     or p_email is null
     or p_ttl_seconds < 60 then
    return query select 'invalid'::text, null::integer, null::jsonb;
    return;
  end if;

  return query
  insert into public.invitation_operations (
    caller_id, idempotency_key, email, status, response_status,
    response_body, expires_at, created_at, updated_at
  )
  values (
    p_caller_id, p_idempotency_key, lower(trim(p_email)),
    'in_progress', null, null, v_expiry, v_now, v_now
  )
  on conflict (caller_id, idempotency_key, email) do update
  set
    status =
      case
        when public.invitation_operations.expires_at <= v_now
          or public.invitation_operations.status = 'failed'
          then 'in_progress'
        else public.invitation_operations.status
      end,
    response_status =
      case
        when public.invitation_operations.expires_at <= v_now
          then null
        else public.invitation_operations.response_status
      end,
    response_body =
      case
        when public.invitation_operations.expires_at <= v_now
          then null
        else public.invitation_operations.response_body
      end,
    expires_at =
      case
        when public.invitation_operations.expires_at <= v_now
          then v_expiry
        else public.invitation_operations.expires_at
      end,
    updated_at = v_now
  returning
    public.invitation_operations.status,
    public.invitation_operations.response_status,
    public.invitation_operations.response_body;
end;
$$;

create or replace function public.complete_invitation_operation(
  p_caller_id uuid,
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
begin
  update public.invitation_operations
  set status =
        case when p_response_status between 200 and 499
             then 'completed'
             else 'failed'
        end,
      response_status = p_response_status,
      response_body = p_response_body,
      updated_at = now()
  where caller_id = p_caller_id
    and idempotency_key = p_idempotency_key
    and email = lower(trim(p_email));
  return found;
end;
$$;

revoke all on function public.consume_invitation_rate_limit(uuid, integer, integer)
  from public, anon, authenticated;
revoke all on function public.begin_invitation_operation(uuid, text, text, integer)
  from public, anon, authenticated;
revoke all on function public.complete_invitation_operation(uuid, text, text, integer, jsonb)
  from public, anon, authenticated;

grant execute on function public.consume_invitation_rate_limit(uuid, integer, integer)
  to service_role;
grant execute on function public.begin_invitation_operation(uuid, text, text, integer)
  to service_role;
grant execute on function public.complete_invitation_operation(uuid, text, text, integer, jsonb)
  to service_role;
