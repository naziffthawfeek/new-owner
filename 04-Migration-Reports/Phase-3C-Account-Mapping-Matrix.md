# Phase 3C - Account Mapping Matrix

Status: preparation only. All Supabase UUIDs are unverified. No accounts or
database records are created or modified by this document.

## 1. Four separate Base44 identities

| Identity key | Name | Exact export email | Base44 status | Exported role | Legacy Base44 ID | Public profile ID | Supabase Auth UUID |
|---|---|---|---|---|---|---|---|
| A | Thawfeek Naziff | `thawfeeknaziff1@gmail.com` | active | admin | `6adb3dfbbc31436481cb6427` | `6aed75647d4dee1a9e6e6110` | UNVERIFIED |
| B | Thawfeek Muhammed | `nuranaz77@gmail.com` | active | user | `6aed87ec234793d0001fe9d5` | `6b087ced34fd843d731bd6b5` | UNVERIFIED |
| C | Naziff | `tnaziff2005@gmail.com` | active | user | `6adb441bfcd4d90074be4959` | `6adb4746548692fd7fdbfc81` | UNVERIFIED |
| D | naziff2005 | `naziff2005@gmail.com` | invited | admin | unavailable | unavailable | UNVERIFIED |

Identity keys A-D are planning labels only. They must not be used as identity
evidence or privilege keys.

## 2. Verification requirements

An entry may receive a Supabase UUID only when all applicable checks pass:

- Exact email match on one unique `auth.users` row.
- Optional provider and confirmation metadata recorded.
- No duplicate or conflicting identity result.
- Legacy ID and public profile corroboration where those fields exist.
- UUID copied only from the verified Auth row.
- Separate human approval for the primary administrator mapping.

Email similarity, display name similarity, username similarity, and Base44 role
export values are insufficient proof.

## 3. Mapping targets

| Identity key | `profiles.id` | `legacy_user_map` | `app_admins` |
|---|---|---|---|
| A | exact verified UUID | `6adb3dfbbc31436481cb6427` -> exact UUID | Eligible only after separate approval |
| B | exact verified UUID | `6aed87ec234793d0001fe9d5` -> exact UUID | Not eligible based on export |
| C | exact verified UUID | `6adb441bfcd4d90074be4959` -> exact UUID | Not eligible based on export |
| D | exact verified UUID, if approved | no legacy ID available | Never by export role alone |

The `profiles` trigger `public.handle_new_user()` should create a profile for
each new Auth UUID. `legacy_user_map` and `app_admins` are intentionally
separate write operations.

## 4. Evidence status

| Account | Base44 evidence | Live Supabase evidence | Current result |
|---|---|---|---|
| A - Thawfeek Naziff | active/admin; legacy and public profile corroborate | exact Auth row and UUID not independently recorded | unverified |
| B - Thawfeek Muhammed | active/user; legacy and profile exist | exact Auth row and UUID not independently recorded | unverified |
| C - Naziff | active/user; legacy and profile exist | exact Auth row and UUID not independently recorded | unverified |
| D - naziff2005 | invited/admin export row; no legacy or profile | exact Auth row and UUID not independently recorded | unverified |

## 5. Dashboard observation

Manually observed in project `jdgykogytlmmatxtspjy`:

- Branch `main`, labeled `PRODUCTION`
- Authentication → Users showed "No users in your project."
- Supporting text said no users had signed up.
- Bottom counter showed "Total: 10 users (estimated)."
- Refreshing did not change the observations.

This evidence establishes zero displayed rows, not a definitive exact Auth user
count. The estimated total remains inconsistent and must not be used to assign
UUIDs.

## 5A. Implementation readiness

No Supabase invitation Edge Function is currently present in the repository.
The existing admin UI can display an invitation role and call a compatibility
method that currently rejects direct invitations. It must not be treated as an
account-migration implementation. Privilege changes must not be inferred from
the UI role field or the Base44 export role.

## 6. Mapping decision matrix

| Decision | Required evidence | Disallowed evidence |
|---|---|---|
| Account exists | exact unique `auth.users` email and UUID | role, display name, username |
| Legacy identity | exported Base44 legacy ID plus exact Auth mapping approval | public profile UUID as an Auth UUID |
| Ordinary account | exact verified Base44 identity and UUID | any export `role=admin` |
| Primary administrator | exact email, legacy ID, profile, unique Auth UUID, separate approval | CSV admin field alone |
| Invited admin-role account | exact owner/email/UUID verification plus separate security approval | Base44 invited admin status alone |

## 7. Future owner reconciliation

Application data contains text legacy owner references. After exact mappings
exist, approved reconciliation should update only the fields with a documented
source mapping.

Fields that require mapped UUID reconciliation include, where applicable:

- `created_by_id`
- `owner_id`
- `listing_owner_id`
- `buyer_id`
- `sender_id`
- `user_id`
- `reporter_id`
- `investor_id`
- storage object ownership

No field should be rewritten based only on email or display name.

## 8. Rollback mapping key

Before future writes, retain:

- Identity key A-D
- Exact Base44 email
- Base44 legacy ID, if available
- Public profile ID, if available
- Verified Supabase UUID
- Auth provider(s)
- Mapping approval/reference
- Timestamp
- Operation result

Do not store passwords, MFA secrets, recovery codes, tokens, or service-role
credentials in this matrix or repository.
