# Pawximity Database and Supabase Architecture

This document defines the security/data-access plan. Provider and emergency-directory schemas plus optional owner-only local-data backup tables are implemented. Cloud sync behavior, verification, review eligibility, health-data handling, and emergency-directory operator decisions remain open for their respective client or workflow implementations.

## Client and trust boundaries

- Mobile app uses one `@supabase/supabase-js` client with project URL and publishable key. Both are visible in the binary and grant no access without grants/policies.
- Every exposed table needs explicit grants and RLS. A policy does not remove an existing grant; grant only required operations.
- Never place a Supabase secret/service-role key in the app, `EXPO_PUBLIC_*`, source control, or device. Service role bypasses RLS.
- Privileged server work may use Supabase Edge Functions with secrets stored in Supabase. Each function authenticates caller, checks a server-controlled role, validates input, performs one narrow operation, and returns only needed fields.
- UI checks are usability, not authorization. RLS is the database authorization boundary.

## Data access matrix

| Data | Anonymous | Authenticated user | Provider applicant/owner | Admin/trusted process |
|---|---|---|---|---|
| Approved profiles, categories, services/prices, public photos | Read published fields only | Same | Read public fields; edit only permitted own submission fields | Approve, publish, correct, retire |
| Pending application | None | None unless applicant | Read/update own pending application only | Review, request changes, approve/reject |
| Verification status/evidence | No documents; approved badge only | Approved status only | Cannot set status; upload own private evidence | Review and set status |
| Public reviews | Read published only | Read; write own eligible review | No control over reviews of own business | Moderate under approved policy |
| Saved provider IDs (optional cloud backup) | None | Read/write own rows only | No access to others | No routine access |
| Pets and care reminders (optional cloud backup) | None | Own pet records only | None unless a separate consent model is approved | Restricted support access only if policy allows/audits |
| Emergency directory | Read published entries | Same | No edits by default | Curate/publish trusted entries |

Separate public-safe columns from application/internal fields. Do not expose documents, private contacts, drafts, or moderation state through broad views. Review views/functions for RLS bypass before exposing them.

## Critical policy rules

### Provider ownership and approval

- Link provider ownership via server-controlled membership/ownership records; a client-supplied provider ID is not proof.
- Applicants access only their own application and allowed submitted fields. Public edits after approval must follow an explicit review/resubmission rule.
- `verified`, `approved`, moderation state, and reviewer identity are never writable by provider client roles. Do not trust editable user metadata for admin status.
- Admin roles are granted by trusted operator processes, not client signup/profile updates.
- Approval checks reviewer role server-side, records actor/time/reason, and publishes only reviewed fields/assets. Provider self-approval is prohibited.

### Pets and personal data

- Every pet/care row is scoped to its owner using `auth.uid()` policies.
- Do not grant providers access to pet health/vaccination data in V1 without explicit consent, purpose, scope, and revocation rules.
- Define fields, retention, export/deletion, and account deletion behavior before storing records.
- Keep health details, notes, and identifiers out of public views and logs.

### Reviews and favorites

- A favorite row is mutable/readable only by its owner.
- Review writes require authentication and ownership. Eligibility, one-review rules, moderation, provider replies, and edit/delete rules remain open; enforce chosen rules in database constraints/RLS or trusted functions, not only UI.
- Users/providers cannot update aggregates, publication/moderation fields, or verification flags.

### Emergency directory

- Public client is read-only for published, operator-maintained entries.
- Providers cannot self-publish emergency contacts/resources without review.
- Keep veterinary and rescue/welfare sources distinct; do not publish unverified contacts or availability.

## Storage plan

Use different bucket access models:

1. **Approved provider media:** public reads only after review. Public buckets bypass read RLS, so never place drafts/unapproved files here; restrict writes/deletes to owner/admin.
2. **Pet photos:** private bucket; owner-only read/write/delete.
3. **Applications and verification documents:** private bucket, applicant and authorized reviewer only. Use unpredictable owner/application-scoped paths; applicants cannot list/read other applications.

Storage RLS checks bucket, authenticated user, path ownership, operation, and application state. Restrict file size/type, generate paths, and verify file contents server-side before publication. Use short-lived signed URLs only when needed; they are bearer links until expiry, so never persist them. Admin promotion is a trusted server action, never a client service key. [Supabase Storage buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals), [Storage RLS](https://supabase.com/docs/guides/storage/security/access-control).

## Integrity and tests

- Use foreign keys, `NOT NULL`, `CHECK`, unique constraints, and indexes for approved invariants.
- Version migrations. Every exposed table change includes grants and RLS policies together.
- Test allowed and denied access as anon, owner, another user, provider owner, and non-admin.
- Use Supabase CLI/pgTAP for RLS, grant, constraint, provider self-approval, and private Storage checks before public exposure.
- Do not use production data as test fixtures. No Realtime or privileged client SQL in V1 without a specific approved need.

### Running database regression tests

Run the local Supabase stack with Docker available, then execute the migration-backed pgTAP suite:

```sh
npx supabase start
npm run test:db
npx supabase stop
```

`npm run test:db` runs `supabase test db` against the local database. The access regression test uses transaction-local fixtures and rolls them back; it does not require or modify production data.

## Decisions before schema

Provider data source/operator and verification; roles and business ownership; provider listing updates; review identity/moderation; service/pricing structures; emergency directory ownership/freshness; health fields/consent/retention; reminder storage/delivery; account deletion; admin audit trail; upload limits; and privacy review for Philippines-first operation.

## Status

### Approved

Supabase, browse-first access, optional auth, RLS-first security, no app secrets, private user data, no provider self-approval, public information read-only until trusted publication, and owner-private pet data unless an explicit consent model is later approved.

### Open

Exact roles/grants/policies, health fields, ownership, verification, review rules, emergency operators, admin process, deletion, privacy/legal requirements, and file restrictions.

### Provider Schema (Slice 4)

Supabase/Postgres is Pawximity's authoritative provider source of truth. The
initial schema is defined in `supabase/migrations/0001_initial_provider_schema.sql`.

- **Tables:** `providers` (system-of-record), `provider_categories` (approved V1 taxonomy only).
- **Public view:** `public_providers` — exposes only published providers and public-safe columns.
- **No external data imported:** OpenStreetMap, MapTiler, Philippine directories,
  government/LGU records, and commercial POI APIs are candidate discovery/enrichment
  only. No bulk import is approved in this slice.
- **No fake/demo providers:** The table starts empty. Results honestly show no
  providers until real, approved data exists.

## Provider Data Architecture

1. **Supabase is the provider source of truth.** External sources may enrich or
   verify candidates but never replace Pawximity's own provider records.
2. **External sources are candidate discovery/enrichment only** unless a licensed
   feed is explicitly approved. No bulk import from OSM, MapTiler, Google, Foursquare,
   directories, or government sources is approved in this slice.
3. **Provider coordinates must be real and source-tracked** (`latitude`, `longitude`,
   `location_source`, `location_accuracy`, `coordinates_verified_at`). Area centroids,
   city centers, and arbitrary coordinates are never stored as provider coordinates.
4. **Providers without coordinates can appear in list results** but cannot appear as
   map markers in the Results Map view. The map filters out missing, non-finite, and
   out-of-range coordinates.
5. **MapLibre React Native + MapTiler** render the Results Map view. A MapTiler key
   is optional for browsing and required only to load map tiles; coordinates remain
   source-tracked provider data and are never inferred from an area or city.
6. **No external bulk provider import is approved yet.** Provenance fields
   (`discovery_source`, `external_reference_id`, `source_url`, `imported_at`,
   `last_checked_at`) exist to support future legitimate discovery/import workflows.
7. **Provider verification and publication are trusted-process controlled.**
   `verification_status` and `publication_status` are never writable by provider
   client roles. Provider self-approval is prohibited.
8. **No fake/demo providers are allowed.**

### Emergency Directory Schema (Slice 8)

Migration `supabase/migrations/0004_emergency_directories.sql` keeps the two
public pathways in separate system-of-record tables:
`emergency_veterinary_directory` and `emergency_rescue_welfare_directory`.
Clients receive SELECT only on `public_emergency_veterinary` and
`public_emergency_rescue_welfare`, which expose published, public-safe fields.
Base-table privileges are revoked for `public`, `anon`, and `authenticated`,
with RLS deny policies as defense in depth. Only trusted processes curate and
publish entries. Unknown 24/7 status stays null. Seed rows are fictional local
draft fixtures with no usable contact details and are never exposed through the
public views.

### Optional User Data Backups

Migration `0006_user_data_backups.sql` adds `user_pets`, `user_pet_reminders`,
and `user_saved_providers` as optional cloud backup tables. They are not required
for browsing and do not replace the local-first SQLite stores. `anon` and
`public` have no table privileges; `authenticated` receives only SELECT,
INSERT, UPDATE, and DELETE, with owner-only `auth.uid() = user_id` RLS policies.
Reminder rows use a composite `(pet_id, user_id)` foreign key so they cannot be
attached to another owner's pet. Notification IDs remain device-local and are
not backed up. pgTAP coverage verifies anonymous denials and User A isolation
from User B's pet, reminder, and saved-provider rows.

### Deferred (remaining)

Tables/indexes/migrations for reviews, provider applications, Edge Functions,
auth callbacks, storage buckets, signed URL code, and generated Supabase types.
Cloud backup client synchronization, account deletion behavior, retention, and
privacy/legal review remain open. Emergency directory operators, source quality,
coverage, and freshness remain open even though the initial read-only schema is
in place.
