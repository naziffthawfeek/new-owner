-- ============================================================================
-- New Owner — Supabase schema
-- Exported from the live project jdgykogytlmmatxtspjy.
-- Idempotent: safe to run again on the same project.
--
-- Run this in the Supabase SQL editor (or `supabase db push`) on the database
-- that will serve the self-hosted app. It creates every table, the admin role
-- table, user profiles, row level security policies, indexes, foreign keys,
-- storage buckets with their policies, and realtime for chat.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Admin role. The only source of truth for "is this user an admin".
--    No client role can read or write it: only the service role and SQL can.
-- ---------------------------------------------------------------------------
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);
alter table public.app_admins enable row level security;
revoke all on table public.app_admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.app_admins a where a.user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Profiles: one row per Supabase auth user, created automatically.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  bio text,
  location text,
  contact_preference text not null default 'platform_only',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 3. Legacy identity map: old Base44 user id -> Supabase auth user id.
--    Used once during the cutover to re-own existing listings and messages.
-- ---------------------------------------------------------------------------
create table if not exists public.legacy_user_map (
  legacy_id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.legacy_user_map enable row level security;

drop policy if exists legacy_user_map_admin_read on public.legacy_user_map;
create policy legacy_user_map_admin_read on public.legacy_user_map
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. Application tables
-- ---------------------------------------------------------------------------
create table if not exists public.business_listings (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  title text,
  business_name text,
  is_confidential boolean default false,
  category text,
  subcategory text,
  description text,
  province text,
  district text,
  location text,
  asking_price numeric,
  price_negotiable boolean default true,
  years_in_operation numeric,
  reason_for_selling text,
  annual_revenue numeric,
  revenue_period text,
  annual_net_profit numeric,
  profit_period text,
  monthly_expenses numeric,
  financials_disclosed boolean default false,
  assets_included text,
  inventory_included boolean default false,
  inventory_value numeric,
  employees_count numeric,
  website text,
  registration_number text,
  photos jsonb default '[]'::jsonb,
  status text not null default 'draft'
    check (status in ('draft', 'pending', 'published', 'rejected', 'suspended', 'paused', 'removed')),
  verification_status text default 'unverified'
    check (verification_status in ('unverified', 'pending', 'verified', 'declined')),
  featured boolean default false,
  is_demo boolean default false,
  admin_notes text,
  moderation_reason text,
  published_date timestamptz
);

create table if not exists public.investment_opportunities (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  title text,
  business_name text,
  business_listing_id text,
  is_confidential boolean default false,
  category text,
  subcategory text,
  description text,
  province text,
  district text,
  location text,
  operating_status text,
  years_in_operation numeric,
  website text,
  logo_url text,
  photos jsonb default '[]'::jsonb,
  investment_required numeric,
  min_investment numeric,
  max_investment numeric,
  funding_purpose text,
  funding_explanation text,
  investors_accepted numeric,
  funding_deadline date,
  structure text,
  structure_other text,
  profit_share_percentage numeric,
  profit_calculation_method text,
  profit_distribution_frequency text,
  investment_duration text,
  loss_sharing text,
  profit_conditions text,
  ownership_percentage numeric,
  company_valuation numeric,
  shareholding_structure text,
  dividend_policy text,
  exit_conditions text,
  project_budget numeric,
  project_investor_contribution numeric,
  project_profit_percentage numeric,
  project_duration text,
  project_profit_method text,
  project_risk_arrangement text,
  repayment_period text,
  repayment_schedule text,
  financing_terms text,
  collateral_details text,
  status text not null default 'draft'
    check (status in ('draft', 'pending', 'published', 'rejected', 'suspended', 'paused', 'funding_completed', 'removed')),
  featured boolean default false,
  listing_tier text default 'free' check (listing_tier in ('free', 'featured', 'premium')),
  admin_notes text,
  moderation_reason text,
  published_date timestamptz,
  funding_completed_date timestamptz
);

create table if not exists public.inquiries (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  listing_id text not null,
  listing_title text,
  kind text default 'business' check (kind in ('business', 'investment')),
  listing_owner_id text not null,
  buyer_id text not null,
  buyer_name text,
  buyer_email text,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'responded', 'closed')),
  last_activity timestamptz,
  last_message_preview text,
  owner_unread boolean default true,
  buyer_unread boolean default false
);

create table if not exists public.messages (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  inquiry_id text not null references public.inquiries (id) on delete cascade,
  listing_id text,
  sender_id text not null,
  sender_name text,
  body text not null,
  buyer_id text,
  listing_owner_id text
);

create table if not exists public.investment_inquiries (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  investment_id text not null,
  investment_title text,
  owner_id text not null,
  investor_id text not null,
  investor_name text,
  investor_email text,
  proposed_amount numeric,
  interest text,
  message text,
  contact_preference text default 'platform' check (contact_preference in ('platform', 'email', 'phone')),
  contact_phone text,
  status text not null default 'pending'
    check (status in ('pending', 'viewed', 'in_discussion', 'accepted', 'declined', 'closed')),
  owner_notes text,
  chat_inquiry_id text
);

create table if not exists public.investment_documents (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  investment_id text not null references public.investment_opportunities (id) on delete cascade,
  owner_id text,
  name text not null,
  file_uri text not null,
  doc_type text default 'other' check (doc_type in ('registration', 'financials', 'performance', 'photos', 'other')),
  notes text
);

create table if not exists public.saved_listings (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  listing_id text not null,
  listing_title text,
  listing_slug_hint text,
  user_id text,
  kind text default 'business' check (kind in ('business', 'investment'))
);

create table if not exists public.reports (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  listing_id text,
  listing_title text,
  kind text default 'business' check (kind in ('business', 'investment')),
  reporter_id text,
  reporter_email text,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  admin_notes text
);

create table if not exists public.notifications (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  user_id text not null,
  title text not null,
  body text,
  link text,
  type text,
  read boolean default false
);

create table if not exists public.policy_acceptances (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  user_id text not null,
  user_email text,
  accepted_at timestamptz not null default now(),
  policy_version text,
  source text
);

create table if not exists public.public_profiles (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  username text not null,
  username_lower text not null unique,
  display_name text not null,
  avatar_url text,
  bio text,
  location text,
  contact_preference text default 'platform_only'
    check (contact_preference in ('platform_only', 'email', 'phone'))
);

create table if not exists public.verification_requests (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  listing_id text not null,
  listing_title text,
  user_id text not null,
  business_name text,
  registration_number text,
  contact_phone text,
  evidence_file_uri text,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  admin_notes text
);

create table if not exists public.categories (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  name text not null,
  slug text,
  description text,
  icon text,
  "order" numeric default 0,
  active boolean default true,
  subcategories jsonb default '[]'::jsonb
);

create table if not exists public.platform_settings (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  synced_at timestamptz,
  key text unique not null,
  site_name text,
  tagline text,
  support_email text,
  support_phone text,
  auto_approve_listings boolean default false,
  require_verification boolean default true,
  featured_slots numeric default 3,
  max_photos numeric default 8,
  listing_expiry_days numeric default 90,
  announcement_enabled boolean default false,
  announcement_text text
);

-- ---------------------------------------------------------------------------
-- 5. Row level security
-- ---------------------------------------------------------------------------
alter table public.business_listings enable row level security;
drop policy if exists business_listings_read on public.business_listings;
create policy business_listings_read on public.business_listings for select
  using (status = 'published' or created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists business_listings_insert on public.business_listings;
create policy business_listings_insert on public.business_listings for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists business_listings_update on public.business_listings;
create policy business_listings_update on public.business_listings for update to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin())
  with check (created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists business_listings_delete on public.business_listings;
create policy business_listings_delete on public.business_listings for delete to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin());

alter table public.investment_opportunities enable row level security;
drop policy if exists investment_opportunities_read on public.investment_opportunities;
create policy investment_opportunities_read on public.investment_opportunities for select
  using (status = 'published' or created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists investment_opportunities_insert on public.investment_opportunities;
create policy investment_opportunities_insert on public.investment_opportunities for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists investment_opportunities_update on public.investment_opportunities;
create policy investment_opportunities_update on public.investment_opportunities for update to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin())
  with check (created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists investment_opportunities_delete on public.investment_opportunities;
create policy investment_opportunities_delete on public.investment_opportunities for delete to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin());

alter table public.categories enable row level security;
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_write on public.categories;
create policy categories_write on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.platform_settings enable row level security;
drop policy if exists platform_settings_read on public.platform_settings;
create policy platform_settings_read on public.platform_settings for select using (true);
drop policy if exists platform_settings_write on public.platform_settings;
create policy platform_settings_write on public.platform_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.inquiries enable row level security;
drop policy if exists inquiries_read on public.inquiries;
create policy inquiries_read on public.inquiries for select
  using (buyer_id = auth.uid()::text or listing_owner_id = auth.uid()::text or public.is_admin());
drop policy if exists inquiries_insert on public.inquiries;
create policy inquiries_insert on public.inquiries for insert to authenticated
  with check (buyer_id = auth.uid()::text);
drop policy if exists inquiries_update on public.inquiries;
create policy inquiries_update on public.inquiries for update to authenticated
  using (buyer_id = auth.uid()::text or listing_owner_id = auth.uid()::text or public.is_admin())
  with check (buyer_id = auth.uid()::text or listing_owner_id = auth.uid()::text or public.is_admin());
drop policy if exists inquiries_delete on public.inquiries;
create policy inquiries_delete on public.inquiries for delete to authenticated
  using (public.is_admin());

alter table public.messages enable row level security;
drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select
  using (buyer_id = auth.uid()::text or listing_owner_id = auth.uid()::text or public.is_admin());
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
  with check (sender_id = auth.uid()::text
    and (buyer_id = auth.uid()::text or listing_owner_id = auth.uid()::text));
drop policy if exists messages_delete on public.messages;
create policy messages_delete on public.messages for delete to authenticated
  using (public.is_admin());

alter table public.investment_inquiries enable row level security;
drop policy if exists investment_inquiries_read on public.investment_inquiries;
create policy investment_inquiries_read on public.investment_inquiries for select
  using (investor_id = auth.uid()::text or owner_id = auth.uid()::text or public.is_admin());
drop policy if exists investment_inquiries_insert on public.investment_inquiries;
create policy investment_inquiries_insert on public.investment_inquiries for insert to authenticated
  with check (investor_id = auth.uid()::text);
drop policy if exists investment_inquiries_update on public.investment_inquiries;
create policy investment_inquiries_update on public.investment_inquiries for update to authenticated
  using (investor_id = auth.uid()::text or owner_id = auth.uid()::text or public.is_admin())
  with check (investor_id = auth.uid()::text or owner_id = auth.uid()::text or public.is_admin());
drop policy if exists investment_inquiries_delete on public.investment_inquiries;
create policy investment_inquiries_delete on public.investment_inquiries for delete to authenticated
  using (public.is_admin());

alter table public.investment_documents enable row level security;
drop policy if exists investment_documents_read on public.investment_documents;
create policy investment_documents_read on public.investment_documents for select
  using (created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists investment_documents_insert on public.investment_documents;
create policy investment_documents_insert on public.investment_documents for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists investment_documents_update on public.investment_documents;
create policy investment_documents_update on public.investment_documents for update to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin())
  with check (created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists investment_documents_delete on public.investment_documents;
create policy investment_documents_delete on public.investment_documents for delete to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin());

alter table public.saved_listings enable row level security;
drop policy if exists saved_listings_read on public.saved_listings;
create policy saved_listings_read on public.saved_listings for select
  using (created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists saved_listings_insert on public.saved_listings;
create policy saved_listings_insert on public.saved_listings for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists saved_listings_update on public.saved_listings;
create policy saved_listings_update on public.saved_listings for update to authenticated
  using (created_by_id = auth.uid()::text) with check (created_by_id = auth.uid()::text);
drop policy if exists saved_listings_delete on public.saved_listings;
create policy saved_listings_delete on public.saved_listings for delete to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin());

alter table public.notifications enable row level security;
drop policy if exists notifications_read on public.notifications;
create policy notifications_read on public.notifications for select
  using (user_id = auth.uid()::text or public.is_admin());
drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert on public.notifications for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete on public.notifications for delete to authenticated
  using (user_id = auth.uid()::text or public.is_admin());

alter table public.reports enable row level security;
drop policy if exists reports_read on public.reports;
create policy reports_read on public.reports for select
  using (created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists reports_update on public.reports;
create policy reports_update on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists reports_delete on public.reports;
create policy reports_delete on public.reports for delete to authenticated
  using (public.is_admin());

alter table public.policy_acceptances enable row level security;
drop policy if exists policy_acceptances_read on public.policy_acceptances;
create policy policy_acceptances_read on public.policy_acceptances for select
  using (user_id = auth.uid()::text or created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists policy_acceptances_insert on public.policy_acceptances;
create policy policy_acceptances_insert on public.policy_acceptances for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists policy_acceptances_delete on public.policy_acceptances;
create policy policy_acceptances_delete on public.policy_acceptances for delete to authenticated
  using (public.is_admin());

alter table public.verification_requests enable row level security;
drop policy if exists verification_requests_read on public.verification_requests;
create policy verification_requests_read on public.verification_requests for select
  using (user_id = auth.uid()::text or created_by_id = auth.uid()::text or public.is_admin());
drop policy if exists verification_requests_insert on public.verification_requests;
create policy verification_requests_insert on public.verification_requests for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists verification_requests_update on public.verification_requests;
create policy verification_requests_update on public.verification_requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists verification_requests_delete on public.verification_requests;
create policy verification_requests_delete on public.verification_requests for delete to authenticated
  using (public.is_admin());

alter table public.public_profiles enable row level security;
drop policy if exists public_profiles_read on public.public_profiles;
create policy public_profiles_read on public.public_profiles for select using (true);
drop policy if exists public_profiles_insert on public.public_profiles;
create policy public_profiles_insert on public.public_profiles for insert to authenticated
  with check (created_by_id = auth.uid()::text);
drop policy if exists public_profiles_update on public.public_profiles;
create policy public_profiles_update on public.public_profiles for update to authenticated
  using (created_by_id = auth.uid()::text) with check (created_by_id = auth.uid()::text);
drop policy if exists public_profiles_delete on public.public_profiles;
create policy public_profiles_delete on public.public_profiles for delete to authenticated
  using (created_by_id = auth.uid()::text or public.is_admin());

-- ---------------------------------------------------------------------------
-- 6. Indexes
-- ---------------------------------------------------------------------------
create index if not exists idx_business_listings_status on public.business_listings (status);
create index if not exists idx_business_listings_owner on public.business_listings (created_by_id);
create index if not exists idx_business_listings_category on public.business_listings (category);
create index if not exists idx_business_listings_location on public.business_listings (province, district);
create index if not exists idx_investment_opportunities_status on public.investment_opportunities (status);
create index if not exists idx_investment_opportunities_owner on public.investment_opportunities (created_by_id);
create index if not exists idx_inquiries_buyer on public.inquiries (buyer_id);
create index if not exists idx_inquiries_owner on public.inquiries (listing_owner_id);
create index if not exists idx_inquiries_listing on public.inquiries (listing_id);
create index if not exists idx_messages_inquiry on public.messages (inquiry_id);
create index if not exists idx_messages_sender on public.messages (sender_id);
create index if not exists idx_investment_inquiries_investor on public.investment_inquiries (investor_id);
create index if not exists idx_investment_inquiries_owner on public.investment_inquiries (owner_id);
create index if not exists idx_investment_documents_investment on public.investment_documents (investment_id);
create index if not exists idx_saved_listings_owner on public.saved_listings (created_by_id);
create index if not exists idx_saved_listings_listing on public.saved_listings (listing_id);
create index if not exists idx_notifications_user on public.notifications (user_id);
create index if not exists idx_reports_status on public.reports (status);
create index if not exists idx_policy_acceptances_user on public.policy_acceptances (user_id);
create index if not exists idx_verification_requests_user on public.verification_requests (user_id);
create index if not exists idx_verification_requests_status on public.verification_requests (status);
create index if not exists idx_public_profiles_username on public.public_profiles (username_lower);

-- ---------------------------------------------------------------------------
-- 7. Storage
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('listing-photos', 'listing-photos', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('private-documents', 'private-documents', false)
  on conflict (id) do nothing;

drop policy if exists storage_public_read on storage.objects;
create policy storage_public_read on storage.objects for select
  using (bucket_id in ('listing-photos', 'avatars'));
drop policy if exists storage_private_read on storage.objects;
create policy storage_private_read on storage.objects for select to authenticated
  using (bucket_id = 'private-documents' and (owner = auth.uid() or public.is_admin()));
drop policy if exists storage_owner_insert on storage.objects;
create policy storage_owner_insert on storage.objects for insert to authenticated
  with check (owner = auth.uid() and bucket_id in ('listing-photos', 'avatars', 'private-documents'));
drop policy if exists storage_owner_update on storage.objects;
create policy storage_owner_update on storage.objects for update to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists storage_owner_delete on storage.objects;
create policy storage_owner_delete on storage.objects for delete to authenticated
  using (owner = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- 8. Realtime (chat and notifications)
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['messages', 'inquiries', 'notifications'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when others then null;
    end;
  end loop;
end $$;