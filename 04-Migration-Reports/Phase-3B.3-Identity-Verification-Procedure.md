# Phase 3B.3 - Development Auth Identity Verification Procedure

Development project: `jdgykogytlmmatxtspjy`

No SQL, account, data or privilege operation was executed while preparing this procedure.

## 1. Dashboard verification

Open **Authentication → Users** in Supabase project `jdgykogytlmmatxtspjy`.

**Manually observed Dashboard evidence:**

- Project ID: `jdgykogytlmmatxtspjy`
- Branch: `main`
- Dashboard branch label: `PRODUCTION`
- The Users table displayed: "No users in your project."
- Supporting text stated that no users had signed up.
- The bottom counter displayed "Total: 10 users (estimated)".
- Refreshing the page did not change either the displayed empty state or the
  estimated counter.

The page showed zero displayed user rows, but the estimated counter
inconsistently reported 10 users. This evidence is not sufficient to determine
the exact Auth user count definitively. The displayed empty state and estimated
count must not be reconciled by assumption.

The local application source and anonymous REST API checks are separate evidence
categories. They do not replace the manually observed Dashboard evidence or
authoritative Auth row inspection.

Search each exact email independently:

- `thawfeeknaziff1@gmail.com`
- `nuranaz77@gmail.com`
- `tnaziff2005@gmail.com`
- `naziff2005@gmail.com`

For exact matches, record:

- Supabase Auth UUID
- exact email
- confirmation state
- providers
- created timestamp
- last sign-in timestamp

Do not use display names as identity evidence.

## 2. Read-only SQL

Run only the following statements in the development project's SQL Editor:

```sql
select
  au.id,
  au.email,
  au.email_confirmed_at,
  au.banned_until,
  au.created_at,
  au.last_sign_in_at
from auth.users au
where au.email in (
  'thawfeeknaziff1@gmail.com',
  'nuranaz77@gmail.com',
  'tnaziff2005@gmail.com',
  'naziff2005@gmail.com'
)
order by au.email;

select
  au.id as auth_user_uuid,
  au.email,
  ai.provider,
  ai.provider_id,
  ai.created_at
from auth.users au
join auth.identities ai on ai.user_id = au.id
where au.email in (
  'thawfeeknaziff1@gmail.com',
  'nuranaz77@gmail.com',
  'tnaziff2005@gmail.com',
  'naziff2005@gmail.com'
)
order by au.email, ai.provider;

select id, email, full_name, updated_at
from public.profiles
where email in (
  'thawfeeknaziff1@gmail.com',
  'nuranaz77@gmail.com',
  'tnaziff2005@gmail.com',
  'naziff2005@gmail.com'
)
order by email;

select legacy_id, user_id, created_at
from public.legacy_user_map
where legacy_id in (
  '6adb3dfbbc31436481cb6427',
  '6aed87ec234793d0001fe9d5',
  '6adb441bfcd4d90074be4959'
)
order by legacy_id;

select user_id, note, created_at
from public.app_admins
order by created_at;
```

All statements are read-only. Do not add account, role, table or privilege mutation statements.

## 3. Identity mapping rules

An account can be marked verified only when:

- the Supabase Auth email exactly equals the Base44 export email;
- the result is one unique Auth user;
- the Base44 legacy ID/public profile evidence agrees;
- no duplicate or conflicting identity result exists.

Email similarity is insufficient.

Display name similarity is not identity evidence.

No UUID will be generated, assumed or copied from a profile unless it comes from an exact verified Auth user row.

## 4. Primary administrator verification

The primary administrator evidence is:

- Email: `thawfeeknaziff1@gmail.com`
- Base44 legacy ID: `6adb3dfbbc31436481cb6427`
- Public profile: `6aed75647d4dee1a9e6e6110`
- Base44 status/role: active/admin

It remains unverified until the exact Auth email and UUID are found.

If a matching Auth UUID exists, it may later be placed in `legacy_user_map` and `app_admins` only through a separately approved server-side operation.

## 5. Invited account

The `naziff2005@gmail.com` account:

- Base44 status: invited
- Exported role: admin
- Legacy ID: unavailable
- Public profile: unavailable
- Supabase UUID: unverified

This account must remain separate and must not receive privileges solely because the Base44 export marks it admin.

## 6. Results

Evidence category findings:

- **Manually observed Supabase Dashboard:** The `main`/`PRODUCTION` branch was
  opened and refreshed in project `jdgykogytlmmatxtspjy`. The page displayed
  no user rows and stated that no users had signed up, while the bottom counter
  displayed "Total: 10 users (estimated)".
- **Local application implementation:** The repository does not include a
  Supabase account-creation or invitation implementation for the four exported
  identities. This is not evidence that the live Auth user list is empty.
- **Anonymous REST API:** Previous checks could read only anonymously exposed
  application resources permitted by RLS. They did not list `auth.users` and
  do not establish the Supabase Auth user count.
- **Actual Supabase Auth user-row listing:** The Dashboard displayed zero
  rows, but the exact Auth user count is not considered definitive because the
  estimated count is 10 and SQL was not executed.

- No exact Auth email match can be confirmed from the available exports alone.
- Individual Supabase UUID mappings remain unverified for all four Base44
  identities.
- No Supabase Auth UUID is available from the exports or an independent live
  Auth listing.
- No `legacy_user_map` or `app_admins` row may be created without an exact
  verified Auth UUID and separately approved server-side operation.
- The active administrator must not be granted privileges based on the Base44
  CSV alone.
- The invited admin-role account remains distinct and must not receive privileges.

The remaining blockers are:

- The user must inspect the live Supabase Dashboard to verify the Auth user
  count and exact-email matches.
- Exact Auth UUIDs are not available in the exports.
- The invited account lacks legacy/profile evidence.
- Existing `legacy_user_map` and `app_admins` rows require SQL Editor review
  by an authorized reviewer.
