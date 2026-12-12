# Phase 3B Review

Review date: 2026-12-12

Scope: read-only review of the migration plan, import utility and generated preflight report.

No SQL, database, storage, import, CSV, schema or production operation was executed during this review.

## 1. Source coverage

All 15 application CSV exports and the user CSV are named and accounted for in the plan.

Covered as available:

- BusinessListing
- Category
- Inquiry
- InvestmentDocument
- InvestmentOpportunity
- Message
- Notification
- PlatformSetting
- PublicProfile
- VerificationRequest

Covered as empty:

- InvestmentInquiry
- PolicyAcceptance
- Report
- SavedListing

The user CSV is accounted for as unresolved identity data.

The plan is more complete than the script: the script processes only 10 available entity exports and does not load the user CSV or the four empty exports.

## 2. Column mapping

The plan provides entity-to-table destinations and identifies `is_sample` as excluded.

For the populated application exports:

- Core `id`, `created_date`, `updated_date`, `created_by_id` fields map to existing columns.
- Business listing fields map to `business_listings`.
- Category fields map to `categories`.
- Inquiry fields map to `inquiries`.
- Investment opportunity fields map to `investment_opportunities`.
- Investment document fields map to `investment_documents`.
- Message fields map to `messages`.
- Notification fields map to `notifications`.
- Platform-setting fields map to `platform_settings`.
- Public-profile fields map to `public_profiles`.
- Verification-request fields map to `verification_requests`.

No populated CSV column was identified as unmapped in the existing schema.

Not yet documented at the field-level row:

- Exact numeric-vs-text coercion for every numeric column.
- Exact null/default behavior for every optional column.
- Exact JSON representation for `photos` and `subcategories`.
- Exact handling of `is_sample=false`, which is correctly excluded but should be reported as a provenance field.

The user CSV fields are not schema-mappable directly:

| CSV field | Destination |
|---|---|
| `email` | Supabase Auth after invitation/account creation |
| `full_name` | `profiles.full_name` |
| `display_name` | `public_profiles.display_name` and/or profile display metadata |
| `username` | `public_profiles.username` |
| `phone` | `profiles.phone` |
| `avatar_url` | `profiles.avatar_url` and/or `public_profiles.avatar_url` after file migration |
| `bio` | `profiles.bio` and `public_profiles.bio` |
| `location` | `profiles.location` and `public_profiles.location` |
| `contact_preference` | Both profile tables |
| `role` | `app_admins` only for an approved mapping |
| `status` | Supabase Auth/invitation state, not a `profiles` column |
| `created_date` | Profile creation or Auth metadata mapping |
| `updated_date` | Profile update timestamp |

## 3. Enum validation

Independent checks found no invalid values in populated CSV enum fields.

Validated against `0001_schema.sql`:

- Business listing status
- Business listing verification status
- Investment status
- Investment listing tier
- Investment operating status
- Inquiry kind and status
- Investment document document type
- Public-profile contact preference
- Verification-request status

Other schema enums with no populated rows:

- Investment inquiry status and contact preference
- Saved-listing kind
- Report kind and status

The plan states unknown enum values should fail, but the script does not implement enum validation.

The enum-validation command shown during preparation was not actually an executable enum check in [scripts/phase3b-import.ps1](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/scripts/phase3b-import.ps1). It was an isolated review command and had no persistent effect on the script or report.

## 4. Numeric, date, boolean, null and JSON validation

Existing conversion helpers exist for:

- Nullable boolean
- Nullable number
- Date
- Nullable JSON

However, the conversion helpers are not applied to CSV rows.

Specific findings:

- Numeric fields are not imported or validated by the script.
- Boolean fields are not imported or validated by the script.
- JSON fields are not transformed or imported by the script.
- Null/empty handling is not implemented by the script.
- Date validation is partially implemented.
- `[double]::IsFinite` is used in `Convert-NullableNumber`, but Windows PowerShell 5.1 does not provide this method. That function would fail if invoked in the current environment.
- Windows PowerShell `[datetimeoffset]::TryParse($value, [ref]$date)` is used with a `datetimeoffset` preinitialized to `MinValue`. The intended parse may work, but the helper has not been exercised against every date format.
- The script's date loop only checks fields matching `'(date|_at)$'`. It misses fields such as `funding_deadline`, because its name ends in `_deadline`, not `_date`.
- The script does not validate `funding_deadline`, `funding_completed_date` and `published_date` through a single explicit date-field list.
- Date parsing did not report failures in the generated report, but the report proves only that limited preflight ran.
- Numeric parsing regex and enum commands used outside the script were review aids, not migration validators.

## 5. Legacy user mapping

This is not reliably solvable from the current exports.

The user CSV:

- Contains 4 users.
- Contains email addresses.
- Contains profile fields.
- Contains `role` and `status`.
- Does not contain Base44 legacy user IDs.

The entity exports contain three unique legacy identity references, but the references are not linked to the user CSV by a reliable mapping field.

Consequently:

- Base44 legacy IDs cannot be safely resolved to Supabase Auth UUIDs.
- No user account should be automatically created.
- Existing owner references should remain unmapped until a reviewed legacy-ID-to-email/UUID mapping is supplied.
- Admin promotion cannot be derived safely from the CSV `role` field alone.
- An invited user with status `invited` cannot be assumed to have a usable Auth account.
- The one user with `status=invited` requires separate Base44/Supabase account identity information.

No existing application record may be re-owned automatically until this mapping exists.

## 6. Relationship and import-order review

Reviewed relationships are valid in source data:

- Investment opportunity -> business listing
- Inquiry -> listing
- Message -> inquiry
- Investment document -> investment opportunity
- Verification request -> business listing

The planned import order is coherent:

1. Categories and settings
2. Listings and opportunities
3. Documents and profiles
4. Inquiries and messages
5. Notifications and verification requests

Missing dependencies:

- Public profiles should validate owner references.
- Inquiry and message owner/buyer references need legacy or mapped identity resolution.
- Notifications need mapped recipient resolution.
- Verification and document owner fields need mapping.
- Investment inquiry and chat-link relationships cannot be tested because the export is empty.

There is no database foreign key from:

- `inquiries.listing_id` to a listing table.
- `investment_opportunities.business_listing_id` to `business_listings`.
- `investment_inquiries.investment_id` to opportunities.

Those relationships are application-level and require explicit preflight validation.

## 7. Script safety review

### Duplicate prevention

The script detects duplicate IDs within each of the 10 processed entity exports.

It does not:

- Hash or identify the duplicate BusinessListing file in Downloads.
- Read or compare the canonical file against a duplicate copy.
- Detect cross-table ID collisions.
- Detect target Supabase conflicts.
- Detect user or username duplicates.

### Validation

The script performs:

- Missing export file checks.
- Missing ID checks.
- Partial date-field checks.
- Duplicate ID checks.

It does not perform:

- Enum validation.
- Numeric validation.
- Boolean validation.
- JSON validation.
- Required-field validation.
- Foreign-key validation.
- Target schema validation.
- Target project readback.
- Target table conflict checks.

### Dry-run isolation

Dry-run is isolated and did not access Supabase.

It does write a JSON report under `04-Migration-Reports`, which is appropriate.

### Transaction safety

No transaction mechanism exists.

The script has no database API, REST call or transaction boundary.

### Rollback

No rollback implementation exists.

The plan describes snapshots and rollback conceptually, but the script cannot insert rows and cannot reverse any imported rows.

### Execute mode

Execute mode refuses execution because it deliberately throws an implementation-not-available error.

The environment-variable guard and project-reference check are useful, but do not constitute an import implementation.

`$AllowExistingConflicts` is declared but never used.

### Date logic

The date-loop condition misses `funding_deadline` and does not validate date-like fields comprehensively.

It also checks fields named `date` or `_at` but does not preserve field type separately from field name.

No invalid date was found in populated exports by the independent review.

## 8. Duplicate BusinessListing handling

The repository export and the Downloads copy are byte-identical SHA-256 matches.

The plan names the repository export as canonical and excludes the other copy conceptually.

No original file is modified or deleted.

The script does not currently inspect the Downloads copy, so duplicate handling should not be considered implemented yet.

## 9. File and sample handling

The plan explicitly defers file downloads and storage uploads.

Inaccessible sample files should not block data migration.

No available export has a populated `is_sample=true` row.

The script explicitly skips file download operations.

The source file inventory is sufficient for later best-effort download work.

No private or public storage mutation occurred during preparation.

## 10. Differences and implementation conflicts

### Original Base44 scope

Original requirements preserve all entities, relationships, permissions and data.

The current exports cover 59 application rows and 4 users.

Four application exports are empty, so no records can be recovered from them.

### Existing Supabase schema

The existing `0001_schema.sql` already creates every required table.

No schema recreation or duplicate table migration is required.

Owner relationships remain text-based legacy references until identity mapping is complete.

### Current local implementation

The local application still contains Base44 compatibility code and an incomplete Base44-shaped adapter.

Direct Supabase data access is not yet complete.

The adapter's `aggregate`, cursor pagination and privileged operations should not be treated as migration guarantees.

The temporary shim should remain until application migration is verified.

## 11. Required corrections before development import testing

The following corrections are required:

1. Replace the preparation script with an implementation that validates every entity export.
2. Account for all 15 application exports and the user CSV explicitly.
3. Add enum validation for every current schema enum.
4. Add numeric, boolean, date, null and JSON validation.
5. Fix `[double]::IsFinite` for Windows PowerShell compatibility.
6. Add an explicit date-field allowlist and validate `funding_deadline`.
7. Add cross-table ID collision detection.
8. Add target-project conflict detection and target schema readback.
9. Add user ID and legacy identity mapping input.
10. Implement transaction-safe batch import or clearly document that REST upserts are non-transactional and compensate per batch.
11. Implement row-level rollback or snapshot/restore logic.
12. Remove or clarify "Remove the duplicate BusinessListing export copy"; the original files must never be deleted.
13. Add canonical duplicate detection without modifying either source file.
14. Add post-import foreign-key and row-count verification.
15. Verify target RLS behavior and service-role-only migration separation.

# Final decision

NOT READY

Reasons:

- The script is not an import utility and cannot execute a development import safely.
- It lacks enum, numeric, boolean, JSON, required-field and relationship validation.
- It contains an incompatible numeric helper call for Windows PowerShell.
- It only validates dates by field-name suffix and misses `funding_deadline`.
- It does not process the user CSV or identity mapping.
- It cannot map Base44 user IDs to Supabase UUIDs reliably.
- It has no target conflict checks, transaction, rollback or post-import verification.
- It does not implement duplicate canonicalization of the BusinessListing export.
- Execute mode is intentionally unimplemented.

Development import testing must wait for approval of the Phase 3B corrections.
