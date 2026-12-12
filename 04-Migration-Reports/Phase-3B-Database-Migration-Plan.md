# Phase 3B - Database Migration Plan

Status: preparation only. No SQL, schema, data, authentication, or storage operation has been executed.

Development project reference: `jdgykogytlmmatxtspjy`

Development URL: `https://jdgykogytlmmatxtspjy.supabase.co`

## 1. Source audit

The repository contains 15 application CSV exports and one user CSV.

| Source | Table | Rows | Import status |
|---|---|---:|---|
| BusinessListing_export.csv | business_listings | 16 | Available |
| Category_export.csv | categories | 17 | Available |
| Inquiry_export.csv | inquiries | 3 | Available |
| InvestmentDocument_export.csv | investment_documents | 1 | Available |
| InvestmentInquiry_export.csv | investment_inquiries | 0 | Empty |
| InvestmentOpportunity_export.csv | investment_opportunities | 1 | Available |
| Message_export.csv | messages | 8 | Available |
| New_Owner-users.csv | auth.users + profiles + app_admins | 4 | Requires legacy ID and Auth mapping |
| Notification_export.csv | notifications | 8 | Available |
| PlatformSetting_export.csv | platform_settings | 1 | Available |
| PolicyAcceptance_export.csv | policy_acceptances | 0 | Empty |
| PublicProfile_export.csv | public_profiles | 3 | Available |
| Report_export.csv | reports | 0 | Empty |
| SavedListing_export.csv | saved_listings | 0 | Empty |
| VerificationRequest_export.csv | verification_requests | 1 | Available |

The duplicate BusinessListing CSV in Downloads is byte-identical to the repository export and must not be imported twice.

No entity record ID duplicates were found within exports or across exports.

No missing references were found in the checked relationships:

- Investment opportunity -> business listing: 1 of 1 valid
- Inquiry -> listing: 3 of 3 valid
- Message -> inquiry: 8 of 8 valid
- Investment document -> investment opportunity: 1 of 1 valid
- Verification request -> business listing: 1 of 1 valid

## 2. Schema compatibility

The existing migration already creates the required application tables, profiles, legacy identity map, RLS policies, indexes, buckets and realtime publication. It should not be recreated.

No schema modification is currently proposed.

Potential implementation conflicts:

- All application tables use text legacy IDs, while Supabase Auth identities are UUIDs.
- Existing RLS policies compare text owner IDs to `auth.uid()::text`.
- `profiles.id` is UUID.
- `legacy_user_map.legacy_id` is text and `legacy_user_map.user_id` is UUID.
- The user CSV has no legacy Base44 user ID, only email and profile fields.
- The user CSV's `role` and `status` fields cannot be imported directly into `profiles`.
- The user CSV's role must map to `app_admins` after a Supabase Auth UUID exists.
- Existing owners remain unmapped until a legacy ID/user UUID map is supplied.

## 3. Field transformations

Common fields for all entity exports:

- `id`: preserve unchanged as text primary key.
- `created_date`: parse ISO 8601 and import as timestamptz.
- `updated_date`: parse ISO 8601 and import as timestamptz.
- `created_by_id`: preserve as legacy text ID and populate `synced_at` with migration time.
- `is_sample`: false for every available row. It is not a database column and must not be imported.

Shared transformations:

- Empty CSV strings become `null`.
- CSV booleans become JSON/SQL booleans.
- Numeric fields become numeric or null after finite-number validation.
- Date fields become ISO/timestamptz or date values.
- JSON-like text fields for `photos` and `subcategories` become JSON arrays.
- Unknown enum values fail preflight and do not enter the import batch.
- Unknown relationship IDs fail preflight for required foreign keys.

## 4. Entity mapping

### BusinessListing -> business_listings

Directly mapped fields are listed in the existing migration. Preserve `photos` as JSON.

Exclude:

- `is_sample`

Validate:

- `status`
- `verification_status`
- Numeric and boolean fields
- Referenced owner IDs

### Category -> categories

Map all application fields. Convert `subcategories` to JSON. Preserve `order` as numeric.

### Inquiry -> inquiries

Map all fields and preserve:

- `listing_id`
- `listing_owner_id`
- `buyer_id`

The listing must resolve to a business or investment opportunity. The owner and buyer are legacy IDs, not UUIDs until mapped.

### InvestmentOpportunity -> investment_opportunities

Map all fields. Convert `photos` to JSON and preserve `business_listing_id` when present.

### InvestmentDocument -> investment_documents

Map all fields. Preserve `investment_id` and `created_by_id`.

`file_uri` will not be migrated as an accessible file unless the URL succeeds.

### InvestmentInquiry -> investment_inquiries

Empty export; no rows.

### Message -> messages

Map all fields and validate `inquiry_id`, `sender_id`, `buyer_id` and `listing_owner_id`.

### Notification -> notifications

Map all fields. Preserve `user_id` as a legacy reference until mapping.

### PolicyAcceptance -> policy_acceptances

Empty export; no rows.

### PublicProfile -> public_profiles

Map all fields. Preserve `username_lower` uniqueness and validate `created_by_id`.

### Report -> reports

Empty export; no rows.

### SavedListing -> saved_listings

Empty export; no rows.

### VerificationRequest -> verification_requests

Map all fields. Preserve `listing_id`, `user_id`, `created_by_id` and private evidence URI.

### PlatformSetting -> platform_settings

Map all fields. It contains the site settings row.

## 5. Legacy users

The user CSV confirms four separate Base44 identities. The accounts must remain separate.

Three active accounts have exact public-profile username matches in `PublicProfile_export.csv`. They can be identified as profile-correlated legacy identities, but the CSV still does not provide legacy Base44 user IDs or Supabase Auth UUIDs.

One invited account has no public-profile username match and no recoverable legacy identity reference. It must remain unmapped until a reviewed Base44 identity export or Supabase UUID mapping is supplied.

The user CSV cannot by itself create Supabase Auth users or associate accounts with UUIDs.

Required future inputs:

1. Base44 legacy ID per user.
2. Corresponding email.
3. Supabase Auth UUID after development invitation/account creation.
4. Admin designation mapping into `app_admins`.

The import procedure must not:

- Invent passwords.
- Invent Auth UUIDs.
- Set `profiles.role`.
- Trust user-provided admin role values.
- Promote a user into `app_admins` without an explicit approved mapping.

When supplied, insert approved mappings into `legacy_user_map`, then rebind owner fields to Supabase UUID text values.

The existing 0001 migration's auth trigger creates `profiles` for every new Auth user. The import script must update, not recreate, those rows.

### Identity mapping table

| Account | Email | Base44 legacy ID | Status | Exported role | Public profile | Supabase UUID |
|---|---|---|---|---|---|---|
| Thawfeek Naziff | `thawfeeknaziff1@gmail.com` | `6adb3dfbbc31436481cb6427` | active | admin | `Naziffthawfeek` / `6aed75647d4dee1a9e6e6110` | Not verified |
| Thawfeek Muhammed | `nuranaz77@gmail.com` | `6aed87ec234793d0001fe9d5` | active | user | `Thaawfeek_muhamed` / `6b087ced34fd843d731bd6b5` | Not verified |
| Naziff | `tnaziff2005@gmail.com` | `6adb441bfcd4d90074be4959` | active | user | `Naziff` / `6adb4746548692fd7fdbfc81` | Not verified |
| naziff2005 | `naziff2005@gmail.com` | Not available | invited | admin | None | Not verified |

The primary admin and two ordinary active accounts have exact public-profile `created_by_id` corroboration. The invited account has no legacy ID or public-profile export match.

### Legacy-ID evidence for the primary administrator

The confirmed primary administrator legacy ID `6adb3dfbbc31436481cb6427` has exact evidence in the exports:

- User export: active, `role=admin`, exact email, username `Naziffthawfeek`.
- Public profile: profile ID `6aed75647d4dee1a9e6e6110`, `created_by_id` equals the legacy ID.
- Business listings: 14 records created by the legacy ID.
- Categories: 17 records created by the legacy ID.
- Inquiries: 5 field references.
- Investment documents: 2 field references.
- Investment opportunity: 1 record.
- Messages: 16 field references.
- Notifications: 8 field references.
- Platform setting: 1 record.

No Supabase Auth UUID has been verified for this or any other account.

### Live mapping-table read-only status

An anonymous read-only Data API check returned:

- `profiles`: HTTP 200, 0 visible rows.
- `legacy_user_map`: HTTP 200, 0 visible rows.
- `app_admins`: HTTP 401.

The zero visible profile/map rows do not prove absence because RLS and authentication apply. The `app_admins` rejection confirms it is not anonymously readable.

### Phase 3B.3 identity verification status

| Account | Supabase Auth UUID | Verification status |
|---|---|---|
| Thawfeek Naziff | Not verified | Dashboard/SQL exact-email match required |
| Thawfeek Muhammed | Not verified | Dashboard/SQL exact-email match required |
| Naziff | Not verified | Dashboard/SQL exact-email match required |
| naziff2005 | Not verified / NOT FOUND candidate | No legacy/profile evidence; separate invited account |

**Manually observed Dashboard evidence:** In project
`jdgykogytlmmatxtspjy`, the `main`/`PRODUCTION` branch Authentication → Users
page displayed "No users in your project." and "No users have signed up," with
no displayed rows after refresh. The bottom counter still showed
"Total: 10 users (estimated)".

The exact Auth user count is not considered definitively zero: the displayed
zero-row state conflicts with the estimated counter of 10. No SQL or
service-role Auth listing was used.

Evidence categories:

- Local application implementation and the manually observed Dashboard are
  distinct sources.
- Local application implementation: no account-creation or invitation path for
  these four exported identities is a repository finding only.
- Anonymous REST API: visible or unvisible application-table responses do not
  establish `auth.users` contents or the Auth user count.
- Dashboard evidence: zero displayed rows are documented, while the estimated
  count of 10 remains inconsistent and not authoritative evidence of exact
  row count.

All Supabase Auth UUID mappings remain unresolved until exact live Auth email
matches and UUIDs are verified. The Base44 identities must remain separate.

The read-only procedure is documented in [Phase-3B.3-Identity-Verification-Procedure.md](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/04-Migration-Reports/Phase-3B.3-Identity-Verification-Procedure.md).

No Auth UUID or role result was fabricated. Any UUID can be recorded only after exact Auth email review and, for the administrator, legacy-ID/public-profile corroboration.

## 5A. Administrator preservation

Confirmed primary administrator identity:

- Name: Thawfeek Naziff
- Email: `thawfeeknaziff1@gmail.com`
- Legacy Base44 User ID: `6adb3dfbbc31436481cb6427`
- Public-profile record: `6aed75647d4dee1a9e6e6110`

The legacy ID is correlated in 65 fields across 9 exports, including 14 business listings and the public profile.

Authoritative Base44 user export information identifies:

- One active account with `role=admin`.
- One invited account with `role=admin`.

No account should be guessed or selected as the administrator without a legacy-ID/UUID mapping. The active admin row is the only operational administrator candidate currently backed by an active account and public-profile correlation. The invited admin row must remain a separate identity and must not receive privileges until it has a verified Supabase Auth UUID.

The primary administrator restoration procedure is:

1. Confirm the Base44 legacy ID for the active admin account.
2. Confirm the four-account email mapping externally, without merging accounts.
3. Create or invite the corresponding Supabase Auth account in the development project.
4. Obtain that account's Supabase Auth UUID.
5. Insert only that UUID into `public.app_admins` through an approved server-side or SQL Editor step.
6. Insert the corresponding `legacy_user_map` row.
7. Rebind the admin account's legacy owner fields to the UUID text value.
8. Verify `public.is_admin()` returns true for that account and false for ordinary accounts.

Do not grant admin privileges from `profiles.role`, browser requests, client state, or frontend role checks.

`app_admins` is deliberately revoked from `anon` and `authenticated` in `0001_schema.sql`, and `is_admin()` uses `security definer` with `app_admins` as the source of truth.

### Administrator verification checklist

- Development admin sign-in succeeds with the preserved active account email.
- The authenticated session has the mapped Supabase Auth UUID.
- `public.is_admin()` returns true for that UUID.
- Admin-only RLS operations succeed.
- Owner-only operations remain restricted to the correct UUID.
- Ordinary accounts return false from `public.is_admin()`.
- Ordinary accounts cannot insert or update `app_admins`.
- The invited admin account has no admin privilege until explicitly accepted and mapped.
- The three ordinary or non-primary accounts remain separate.
- The administrator account's original associated listings, inquiries, messages, notifications and profiles are re-owned to its UUID.
- Revoke test privileges can be performed only by an approved server-side admin step.

## 6. Safe import order

1. Preflight and canonicalize all local CSVs.
2. Remove the duplicate BusinessListing export copy.
3. Validate IDs, required fields, enums, dates and numerics.
4. Validate relationship references.
5. Validate target project reference.
6. Preflight target tables for conflicting IDs.
7. Import categories and platform settings.
8. Import business listings.
9. Import investment opportunities.
10. Import investment documents.
11. Import public profiles.
12. Import inquiries.
13. Import messages.
14. Import notifications.
15. Import verification requests.
16. Import existing policy, report and saved-listing exports only if they become non-empty.
17. Reconcile legacy users only after UUID mappings exist.
18. Run post-import relationship and row-count checks.

Empty exports should be recorded as empty and not create placeholder rows.

## 7. Duplicate and conflict policy

Before import:

- Canonical BusinessListing file is `01-Base44-Data-Exports/BusinessListing_export.csv`.
- Duplicate copies by SHA-256 are excluded.
- Duplicate IDs within a table fail preflight.
- Cross-table ID collisions fail preflight.
- Existing target IDs fail preflight unless an explicit reviewed update mode is used.
- Required relationship gaps fail preflight.
- Invalid enums fail preflight.
- Missing required values fail preflight.
- Optional fields can remain null or retain existing defaults.

## 8. Rollback procedure

For each development run:

1. Record the run ID and UTC timestamp.
2. Export or snapshot every target table before import.
3. Record successfully inserted IDs and table name.
4. Record failed/skipped IDs and reasons.
5. Import in dependency order.
6. Mark a table batch complete only after row/count verification.
7. If a batch fails, stop the remaining batches.
8. Roll back only IDs recorded by the run, never all table data.
9. Restore only the snapshot fields for updated rows.
10. Preserve the original CSV and report files.

No destructive rollback SQL is included.

## 9. File handling

The database plan does not import files.

Later file preparation should:

- Attempt public URL download for Base44 listing photos, logos and avatars.
- Use authorized signed URL access for private documents.
- Skip HTTP failures, expired URLs and missing files.
- Use `listing-photos`, `avatars` and `private-documents` buckets.
- Rewrite database fields only after successful upload.
- Preserve original URL/URI in a migration trace field or report.
- Leave missing images/documents null or unavailable.
- Never block record imports solely because a file is unavailable.

No inaccessible sample file should be invented or replaced.

## 10. Import utility

A preparation utility is included at [scripts/phase3b-import.ps1](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/scripts/phase3b-import.ps1).

It defaults to read-only preflight and requires:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `-Execute`

The service role environment variables are for a server-side migration process only. They must never be placed in Vite variables or `.env.local`.

The utility does not execute by default and was not executed during preparation.

## 11. Conflicts with the original requirements

The original requirements and current implementation conflict only in the following areas:

- The original migration requirement anticipated preserving Base44 users and user IDs. The current CSV has no Base44 user ID and cannot supply this mapping.
- The original requirement anticipated full MFA preservation. Existing MFA secrets cannot transfer; the new app prepares for Supabase TOTP re-enrollment.
- The original requirement anticipated direct Supabase schema/table migration. The current implementation already has 0001_schema.sql and should reuse it.
- The original Base44 sync function is not suitable as a future application dependency.
- The temporary Base44-shaped Supabase shim may hide schema mismatches and must remain until direct Supabase migrations are verified.

These conflicts do not require deleting existing functionality or inventing data.

## 12. Pre-import checklist

Before approval or execution:

- Confirm development project reference.
- Confirm 0001_schema.sql exists in the development project.
- Confirm storage buckets exist if file migration is included.
- Supply a legacy Base44 user ID export or mapping.
- Supply Supabase Auth UUIDs for existing users if account recreation is possible.
- Review admin promotions.
- Apply no production changes.
- Run the utility in preflight/dry-run mode.
- Review the generated JSON report.
- Obtain explicit approval before `-Execute`.

## 13. Phase 3B.1 corrections status

The Phase 3B.1 validator now accounts for all 15 application CSV exports and the user CSV.

It validates:

- Legacy duplicate IDs.
- Required fields.
- Numeric fields.
- Boolean fields.
- Timestamp and date fields.
- JSON fields.
- Schema enum values.
- Source relationship references.
- Unresolved Base44 identity information.
- Deferred file references.

The utility is deliberately dry-run-only. `-Execute` currently refuses to mutate data and reports that execution requires a separately reviewed, isolated execution implementation with transaction and rollback support.

No development database import should proceed until this remaining execution implementation is tested in an isolated environment.
