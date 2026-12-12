# New Owner Migration Backup Validation Report

Audit date: 2026-12-12

## Scope and Safety

This was a read-only audit.

- No CSV files were modified or deleted.
- No ZIP entries were extracted or modified.
- No Supabase project was connected.
- No production database or storage resource was accessed.
- No personal user values are reproduced in this report.

## Folder Resolution

The exact folder `NewOwner-Migration` was not present in the searched Desktop, Downloads, Documents, or OneDrive locations.

The existing migration assets are organized in the repository workspace:

- Data exports: [01-Base44-Data-Exports](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/01-Base44-Data-Exports)
- Exported project: [02-Base44-Project-Export](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/02-Base44-Project-Export)
- ZIP: [New owner.zip](/C:/Users/Naziff%20Thawfeek/Downloads/New%20owner.zip)

The ZIP was named `New owner.zip`, not `own-lanka-biz.zip`. The exact `own-lanka-biz.zip` filename was not found.

## CSV Inventory and Record Counts

| CSV | Records | Bytes |
|---|---:|---:|
| BusinessListing_export.csv | 16 | 20,502 |
| Category_export.csv | 17 | 5,295 |
| Inquiry_export.csv | 3 | 1,578 |
| InvestmentDocument_export.csv | 1 | 508 |
| InvestmentInquiry_export.csv | 0 | 0 |
| InvestmentOpportunity_export.csv | 1 | 2,322 |
| Message_export.csv | 8 | 2,502 |
| New_Owner-users.csv | 4 | 1,199 |
| Notification_export.csv | 8 | 2,310 |
| PlatformSetting_export.csv | 1 | 550 |
| PolicyAcceptance_export.csv | 0 | 0 |
| PublicProfile_export.csv | 3 | 1,144 |
| Report_export.csv | 0 | 0 |
| SavedListing_export.csv | 0 | 0 |
| VerificationRequest_export.csv | 1 | 603 |

### Confirmed record total

The exports contain 59 application-record rows:

- 16 businesses
- 17 categories
- 3 inquiries
- 1 investment document
- 1 investment opportunity
- 8 messages
- 8 notifications
- 1 platform-setting row
- 3 public profiles
- 1 verification request

Total from the application entity exports: 59.

Additional user rows: 4.

Empty exports:

- InvestmentInquiry
- PolicyAcceptance
- Report
- SavedListing

## Duplicate BusinessListing Exports

Two BusinessListing CSV files were found:

- [01-Base44-Data-Exports/BusinessListing_export.csv](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/01-Base44-Data-Exports/BusinessListing_export.csv)
- [Downloads/BusinessListing_export.csv](/C:/Users/Naziff%20Thawfeek/Downloads/BusinessListing_export.csv)

Both files have SHA-256:

`44DB542449778D123DF14E515E7647A6714FA47E94A4241A6DB9F90358441A3D`

Conclusion: they are byte-for-byte duplicates. One copy should be treated as a duplicate and excluded from import or reconciliation.

## Duplicate and Relationship Checks

No duplicate record IDs were found within any CSV export.

No record ID collision was found across entity exports.

| Relationship | Rows | Valid | Missing | Null |
|---|---:|---:|---:|---:|
| Investment opportunity -> business listing | 1 | 1 | 0 | 0 |
| Inquiry -> listing | 3 | 3 | 0 | 0 |
| Message -> inquiry | 8 | 8 | 0 | 0 |
| Investment document -> investment opportunity | 1 | 1 | 0 | 0 |
| Verification request -> business listing | 1 | 1 | 0 | 0 |

No missing or invalid entity references were detected in the tested relationships.

## User Identity Findings

`New_Owner-users.csv` contains 4 rows.

It does not contain an `id` column. It contains profile and contact fields, but no field that can be directly used to map an existing Base44 account to a Supabase Auth UUID.

Therefore:

- Existing users cannot be identity-mapped from this CSV alone.
- Base44 legacy IDs must be recovered from owner/reference columns or an additional Base44 user export containing IDs.
- Passwords and MFA factors cannot be exported.

No personal names, emails or phone numbers are reproduced here.

## File URL Audit

The following CSV fields contain file or external URL values:

| Field | Records/rows with values | Unique URLs detected | Base44 URLs detected |
|---|---:|---:|---:|
| `photos` | 18 cells | 25 | 8 |
| `logo_url` | 1 | 1 | 1 |
| `avatar_url` in user export | 3 | 3 | 3 |
| `avatar_url` in public-profile export | 3 | 3 | 3 |
| `file_uri` in investment-document export | 1 | Not URL-counted; field has a value | Download required |
| `evidence_file_uri` in verification export | 1 | Not URL-counted; field has a value | Signed download required |

Additional observations:

- 17 unique photo URLs are not Base44-hosted and may be Unsplash or other external URLs.
- The 8 Base44 photo URLs require downloading or replacing.
- The 1 Base44 investment opportunity logo requires downloading.
- The 3 user avatar URLs require downloading.
- The 3 public-profile avatar URLs require downloading or deduplication if they overlap user avatars.
- Private investment and verification evidence require signed Base44 access before migration.

## Project ZIP Audit

The ZIP at [Downloads/New owner.zip](/C:/Users/Naziff%20Thawfeek/Downloads/New%20owner.zip) is structurally readable. Opening it did not report corruption.

ZIP summary:

- 232 entries
- 175 JSX files
- 24 JavaScript files
- 17 JSONC files
- 4 JSON files
- 3 TypeScript files
- 4 Markdown files
- 1 HTML file
- 1 SQL file

The archive contains:

- `src/`
- `base44/`
- `supabase/`
- `docs/`
- Root configuration files
- A migration document
- A Supabase schema and adapter

The ZIP filename is not the application name. The application identity is New Owner.

The extracted [02-Base44-Project-Export](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/02-Base44-Project-Export) directory has the same major structure found in the ZIP.

## Additional Files to Download from Base44

Before cutover, download or otherwise replace:

1. 8 unique Base44-hosted listing or gallery photo URLs found in business listing records.
2. The Base44-hosted investment opportunity logo.
3. 3 user avatar files.
4. 3 public-profile avatar files.
5. The investment-document file referenced by `InvestmentDocument.file_uri`.
6. The verification evidence file referenced by `VerificationRequest.evidence_file_uri`.
7. The hard-coded Base44 logo asset used by [BeonzLogo.jsx](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/02-Base44-Project-Export/src/components/brand/BeonzLogo.jsx).
8. Confirm and inventory any Base44 file URLs not represented in the export fields, especially future listing photos, avatars or private documents.

Private files must be downloaded with authorized signed URLs while the Base44 application remains active.

## ZIP and External Asset Considerations

The project export is source code and configuration. It does not appear to contain a separate asset archive.

External assets found in source include:

- Unsplash image URLs.
- Google Fonts URLs.
- A Wix static image.
- A Base44-hosted company logo.

Only Base44-hosted files requiring independent hosting should be migrated into Supabase Storage.

## Backup Readiness Conclusion

The data export set is structurally usable:

- 59 application rows plus 4 user rows.
- No duplicate entity record IDs.
- No cross-entity duplicate IDs.
- No tested relationship gaps.
- Four expected exports are empty.
- One BusinessListing export is duplicated exactly.
- Private and public file downloads are still required.
- Legacy identity mapping remains incomplete because the users CSV has no Base44 ID field.
- The original project ZIP name differs from the application name.

No import or migration step should proceed until:

1. The exact legacy user ID mapping is obtained.
2. A file inventory is downloaded and checksummed.
3. Supabase storage destinations are approved.
4. Duplicate listing CSV copies are reconciled by one canonical file.
