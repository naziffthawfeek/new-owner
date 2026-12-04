# Moving New Owner off Base44

The Supabase backend is ready. This document is the cutover: get the code out of
Base44, point it at Supabase, and host it yourself.

Nothing here changes the running app. It still runs on Base44 until you complete
these steps on your own host.

---

## 0. What is already done in Supabase

Project `jdgykogytlmmatxtspjy`.

| Area | State |
|---|---|
| Tables | 14 application tables + `profiles` + `app_admins` + `legacy_user_map` |
| Records | 59 (16 businesses, 1 investment, 3 inquiries, 8 messages, 1 document, 8 notifications, 3 public profiles, 1 verification request, 17 categories, 1 settings row) |
| RLS | Enabled on all 17 tables, 53 policies; admin truth in `app_admins`, checked by `is_admin()` |
| Indexes | 22 on the columns the app filters by |
| Foreign keys | messages → inquiries, investment documents → opportunities (cascade delete) |
| Storage | `listing-photos` (public), `avatars` (public), `private-documents` (private), 5 policies |
| Realtime | `messages`, `inquiries`, `notifications` |
| Auth | `profiles` row created automatically for every new user; `updated_at` trigger |

Verified with real requests: anonymous visitors see published listings (16) and
categories, get zero rows from `messages`, `inquiries`, `profiles`, and are
rejected when inserting. A signed-in non-owner gets zero private rows,
`is_admin() = false`, and cannot create a record under another user's id.

Files in this repo:

- `supabase/migrations/0001_schema.sql` — the whole database, reproducible.
- `supabase/adapter/supabaseClient.js` — the Supabase browser client.
- `supabase/adapter/base44Shim.js` — a Base44-shaped API over Supabase, so most
  of the 58 Base44-touching files keep working with few edits.

---

## 1. Get the code

From the editor top bar: **More actions → Export project as ZIP**.
Or connect a repository in **Workspace settings → Git** and clone it.

```bash
unzip own-lanka-biz.zip -d new-owner
cd new-owner
npm install
npm run dev
```

The app will not be functional yet: it still talks to Base44.

---

## 2. Point the frontend at Supabase

```bash
npm i @supabase/supabase-js
npm rm @base44/sdk @base44/vite-plugin
```

- Remove the Base44 plugin from `vite.config.js`.
- Delete `src/api/base44Client.js` and `src/lib/app-params.js`.
- Create `.env` (and the same variables in your host's dashboard):

```
VITE_SUPABASE_URL=https://jdgykogytlmmatxtspjy.supabase.co
VITE_SUPABASE_ANON_KEY=<Project Settings → API → anon public key>
```

The anon key is meant to be public: RLS is what protects the data. The
`service_role` key must never appear in frontend code, `.env` files committed to
git, or the bundle — it is only for Edge Functions.

Copy `supabase/adapter/supabaseClient.js` to `src/lib/supabaseClient.js`.

---

## 3. Authentication

Supabase Auth replaces Base44's session handling. The pieces:

| Base44 | Supabase |
|---|---|
| `base44.auth.me()` | `getSession()` + `profiles` row + `rpc("is_admin")` |
| `base44.auth.isAuthenticated()` | `getSession()` |
| `base44.auth.register({email,password})` | `signUp({email,password})` |
| `base44.auth.verifyOtp({email,otpCode})` | `verifyOtp({email,token,type:"signup"})` |
| `base44.auth.resendOtp(email)` | `resend({type:"signup",email})` |
| `base44.auth.loginViaEmailPassword` | `signInWithPassword` |
| `base44.auth.loginWithProvider` | `signInWithOAuth({provider})` |
| `base44.auth.resetPasswordRequest` | `resetPasswordForEmail` |
| `base44.auth.resetPassword` | `updateUser({password})` |
| `base44.auth.logout()` | `signOut()` |
| `base44.auth.updateMe(data)` | `update` on `profiles` |
| `base44.users.inviteUser` | Edge Function + `auth.admin.inviteUserByEmail` |

Work through it in this order:

1. **Session context.** Rewrite `src/lib/AuthContext.jsx` to read the Supabase
   session (`getSession()` once, then `onAuthStateChange`), keeping the same
   exported `useAuth()` shape so pages do not change. `ProtectedRoute` stays as
   it is; it now reads the Supabase session.
2. **Auth pages.** `Login`, `Register`, `ForgotPassword`, `ResetPassword` — swap
   the calls per the table above. `Register` no longer needs the Base44 OTP
   screen unless you keep email confirmation on: with confirmation on, Supabase
   emails a link instead of a 6-digit code. If you want codes, keep the OTP
   screen and use `verifyOtp({email, token, type:"signup"})`.
3. **MFA.** The seeded MFA screens are Base44-specific. Either replace them with
   Supabase TOTP (`auth.mfa.enroll`, `challenge`, `verify`) or drop MFA for the
   first cutover and remove the `/mfa` route.
4. **Session persistence** is handled by the client options
   (`persistSession`, `autoRefreshToken`); a page refresh keeps the user signed in
   and logout clears the stored session.
5. **Email.** Password resets and confirmations are sent by Supabase. Configure
   custom SMTP in Authentication → Emails, and set the Site URL and redirect
   allow-list to your domain (`/reset-password`, `/login`).

---

## 4. Data layer

Two routes; the first is much less work.

**Route A (recommended).** Copy `supabase/adapter/base44Shim.js` to
`src/api/base44Client.js`. It maps every entity to its table and translates
Base44's Mongo-style filters to PostgREST, so most pages work unchanged:

| Base44 entity | Supabase table |
|---|---|
| BusinessListing | `business_listings` |
| InvestmentOpportunity | `investment_opportunities` |
| Inquiry | `inquiries` |
| Message | `messages` |
| InvestmentInquiry | `investment_inquiries` |
| InvestmentDocument | `investment_documents` |
| SavedListing | `saved_listings` |
| Report | `reports` |
| Notification | `notifications` |
| PolicyAcceptance | `policy_acceptances` |
| PublicProfile | `public_profiles` |
| VerificationRequest | `verification_requests` |
| Category | `categories` |
| PlatformSetting | `platform_settings` |
| User | `profiles` |

The adapter is a starting point, not a guarantee: test each page. Known gaps to
fix by hand:

- `aggregate()` is not implemented (used by admin statistics) — rewrite those as
  `count()` calls or a select plus a reduce.
- Paging: `next_cursor` is not returned, so "load more" lists need offset paging.
- `base44.functions.invoke("supabaseSync")` — delete it; nothing to sync once the
  app reads Supabase directly.
- `base44.integrations.Core.InvokeLLM` (6 call sites) — move to an Edge Function
  with your own AI provider key.
- `base44.users.inviteUser` — Edge Function only.

**Route B.** Replace calls file by file, starting with
`src/hooks/useCategories.js`, `src/hooks/useSavedListings.js`,
`src/hooks/useUnreadMessages.js`, then `src/pages/Explore.jsx`,
`src/pages/dashboard/*`, `src/pages/admin/*`.

---

## 5. Storage

Buckets already exist:

- `listing-photos` — public, listing and investment images.
- `avatars` — public, profile pictures.
- `private-documents` — private, financial and identity evidence; only the owner
  and admins can read, via signed URLs.

Existing files live in Base44 storage and their URLs stop working after cutover.
Copy them while the Base44 app is still live: for each record's image/document
URI, create a signed URL in Base44, download the file, upload it to the matching
bucket under `<user_id>/<file>`, and rewrite the stored field. Do this for
`business_listings.photos`, `investment_opportunities.photos` and `logo_url`,
`public_profiles.avatar_url`, `profiles.avatar_url`, and
`investment_documents.file_uri` / `verification_requests.evidence_file_uri`.

---

## 6. Users and identity

Passwords cannot leave Base44, so nobody is migrated with a password, and no
accounts are invented.

1. **Invite.** From an Edge Function with the service role key, call
   `supabase.auth.admin.inviteUserByEmail(email)` for each existing user. They
   receive a link and set their own password. Google sign-in can be enabled as an
   alternative.
2. **Map old ids.** Existing rows still point at Base44 user ids. Once a person
   has a Supabase account, record the link:

   ```sql
   insert into public.legacy_user_map (legacy_id, user_id)
   values ('<base44_user_id>', '<supabase_user_id>');
   ```

   Then re-own their data (repeat per owner column):

   ```sql
   update public.business_listings t set created_by_id = m.user_id::text
     from public.legacy_user_map m where t.created_by_id = m.legacy_id;
   update public.investment_opportunities t set created_by_id = m.user_id::text
     from public.legacy_user_map m where t.created_by_id = m.legacy_id;
   update public.saved_listings t set created_by_id = m.user_id::text
     from public.legacy_user_map m where t.created_by_id = m.legacy_id;
   update public.notifications t set user_id = m.user_id::text
     from public.legacy_user_map m where t.user_id = m.legacy_id;
   update public.public_profiles t set created_by_id = m.user_id::text
     from public.legacy_user_map m where t.created_by_id = m.legacy_id;
   update public.policy_acceptances t set user_id = m.user_id::text
     from public.legacy_user_map m where t.user_id = m.legacy_id;
   update public.reports t set created_by_id = m.user_id::text
     from public.legacy_user_map m where t.created_by_id = m.legacy_id;
   update public.verification_requests t set user_id = m.user_id::text
     from public.legacy_user_map m where t.user_id = m.legacy_id;
   update public.investment_documents t set created_by_id = m.user_id::text
     from public.legacy_user_map m where t.created_by_id = m.legacy_id;
   update public.inquiries t set buyer_id = m.user_id::text
     from public.legacy_user_map m where t.buyer_id = m.legacy_id;
   update public.inquiries t set listing_owner_id = m.user_id::text
     from public.legacy_user_map m where t.listing_owner_id = m.legacy_id;
   update public.messages t set buyer_id = m.user_id::text
     from public.legacy_user_map m where t.buyer_id = m.legacy_id;
   update public.messages t set listing_owner_id = m.user_id::text
     from public.legacy_user_map m where t.listing_owner_id = m.legacy_id;
   update public.messages t set sender_id = m.user_id::text
     from public.legacy_user_map m where t.sender_id = m.legacy_id;
   update public.investment_inquiries t set investor_id = m.user_id::text
     from public.legacy_user_map m where t.investor_id = m.legacy_id;
   update public.investment_inquiries t set owner_id = m.user_id::text
     from public.legacy_user_map m where t.owner_id = m.legacy_id;
   ```

   Until a user is mapped, their rows stay readable to admins only — nobody sees
   someone else's data, and nothing is lost.
3. **Admins.** Make yourself an admin once, from SQL:

   ```sql
   insert into public.app_admins (user_id, note) values ('<your_supabase_user_id>', 'owner');
   ```

   Admin rights then come from the database. A client cannot grant itself admin:
   `app_admins` has no client policies and `role` is never read from a user-editable field.

---

## 7. Privileged operations (Edge Functions)

Anything that must act beyond the caller's own rows runs server-side with the
service role key, and must verify the caller first:

```ts
// supabase/functions/invite-user/index.ts (sketch)
const jwt = req.headers.get("Authorization")?.replace("Bearer ", "");
const { data: caller } = await admin.auth.getUser(jwt!);
const { data: isAdmin } = await admin
  .from("app_admins").select("user_id").eq("user_id", caller.user!.id).maybeSingle();
if (!isAdmin) return new Response("Forbidden", { status: 403 });
await admin.auth.admin.inviteUserByEmail(email);
```

Functions you will need: invite user, delete/suspend user, notify another user,
send transactional email, and any AI call (`InvokeLLM` replacement). Rate-limit
sensitive ones at the edge, and rely on Supabase Auth's built-in limits for
sign-up and password reset.

---

## 8. Deploy

- **Vercel / Netlify:** build `npm run build`, output `dist`, SPA rewrite of all
  paths to `/index.html`, environment variables from step 2.
- **Supabase → Authentication → URL Configuration:** Site URL = your domain;
  redirect URLs = `https://your-domain/reset-password` and `/login`.
- Point the domain at the new host and keep Base44 running until the checks below pass.

---

## 9. Verification checklist

| # | Check | How |
|---|---|---|
| 1 | Registration | Sign up with a fresh email; `profiles` gets a row via trigger |
| 2 | Login / logout | Session appears in Application → Local Storage; logout clears it |
| 3 | Password reset | Request reset, open the email link, set a new password, sign in |
| 4 | Session persistence | Refresh on `/dashboard`; still signed in |
| 5 | Profile updates | Edit profile, reload, values persist |
| 6 | Listings and explore | Published listings visible signed out; drafts visible only to owner |
| 7 | CRUD | Create, edit, publish, pause, delete a listing; refresh between steps |
| 8 | Uploads | Upload a listing photo and a private document; public image loads, private file needs a signed URL |
| 9 | Admin | Dashboard counts, moderation approve/reject, settings save, categories edit |
| 10 | RLS blocks anonymous | `curl` the REST endpoint with only the anon key: `messages` returns `[]` |
| 11 | No cross-user access | Sign in as user B, request user A's inquiry id: empty result |
| 12 | No Base44 calls | `grep -r "base44" src` returns nothing (or only this doc's shim name) |
| 13 | No duplicates / losses | Row counts match the table above, ids unchanged |
| 14 | Realtime | Two browsers, one inquiry: a new message appears without reload |

---

## 10. Limitations and manual work

- **Passwords** cannot be exported; every user must set one through an invite.
  Nobody can sign in to the new host until they do.
- **Legacy user ids** must be mapped before owners see their own historical
  listings and chats (admins see everything meanwhile).
- **Files** must be copied while the Base44 app still exists; after that the old
  URLs are gone.
- **AI calls** (`InvokeLLM`, 6 call sites) need a new provider key and an Edge
  Function.
- **Email** needs SMTP configured in Supabase for reliable delivery.
- **MFA** must be re-implemented with Supabase TOTP if you want to keep it.
- **Analytics** recorded by the Base44 SDK is not carried over; add your own
  analytics on the new host.
- The Base44 app remains the live site until the new host passes the checklist.
  Keep the sync button in Admin settings until then, because it is what keeps the
  Supabase copy current while the Base44 version is still taking writes. Delete
  `supabaseSync` and that tab as the last step.
