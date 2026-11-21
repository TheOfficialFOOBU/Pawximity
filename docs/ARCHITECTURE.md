# Pawximity Technical Architecture

**Status:** Architecture proposal for the existing Expo Router shell and Supabase migrations; feature implementation remains in progress.
**Version check:** 2026-11-16. Recheck SDK patches, store requirements, and provider pricing at bootstrap.

## Runtime and build

### Expo and React Native

Recommend **Expo SDK 58 stable**, using its managed React Native 0.88 and React 19.3 versions. The SDK reference lists Node.js 22.13.x, Android 7+, and iOS 16.4+ as its current minimums; the product's supported OS floor and app-store requirements still need confirmation. Do not independently pin React Native or React; use the SDK template and `npx expo install` to keep native modules compatible. Avoid beta/canary packages and experimental compiler/native APIs. SDK 58 is the current stable line and supports the iOS 27 lifecycle by default. SDK 57 is a fallback if SDK 58 shows regressions, but verify the current iOS lifecycle requirements if choosing it. Recheck release status and current patch immediately before bootstrap. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [SDK 58 release](https://expo.dev/changelog/sdk-58), [SDK 57 release](https://expo.dev/changelog/sdk-57).

### Expo Router and TypeScript

- Use Expo Router with routes in `src/app/`; start from the official SDK 58 Router template.
- Extend the Expo TypeScript base config and enable `strict`. Keep other compiler settings close to the official template.
- Use typed routes only if stable for the selected SDK; otherwise type route parameters explicitly and avoid experimental flags.
- Avoid a custom root entry, custom navigator, or native project folders unless a proven native need requires one.

### Development and release builds

Use a custom Expo development build (`expo-dev-client`) for device work and native dependencies. Expo recommends development builds for production-grade apps; Expo Go is only a quick smoke-test tool. Iterate on Android locally and use an EAS cloud iOS build if no Mac/Xcode is available. Keep development, preview/internal, and production profiles separate. Test Android early and iOS before release. CI, OTA updates, and store submission setup wait until ownership and release process are decided. [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/), [Expo Router](https://docs.expo.dev/router/introduction/).

## Minimum project structure

Create folders only when code needs them. Co-locate hooks, API/service calls, types, and validation with their feature.

```text
src/app/                              Expo Router layouts and route adapters
src/features/discovery/               Discover, search, results, profiles, emergency
src/features/pets/                    Pet profiles and care records
src/features/saved/                   Saved-provider behavior
src/features/account/                 Auth, personal settings, privacy
src/features/provider-application/     Only if approved for V1
src/shared/ui/                        Components reused across features
src/shared/theme/                     Approved tokens/theme access
src/lib/supabase.ts                   One configured Supabase client
src/lib/query-client.ts               TanStack Query setup, if adopted
```

Add `components/`, `hooks/`, `api/`, `types/`, or `validation/` inside a feature only when justified. Routes compose screens and navigate; they do not own domain rules, authorization, or database queries. Avoid global `utils/`, `hooks/`, `services/`, and `types/` buckets at project start. Put generated Supabase types beside the client.

When a route needs a substantial view composition, keep that screen in its feature (for example, `features/discovery/screens/ResultsScreen.tsx`) and make the route a thin adapter. Simple routes can render a feature view directly; do not create a screen wrapper for every route by convention.

## Navigation

Root stack → four-tab navigator. Each tab owns a stack so tab switching preserves state and Android back pops within the current flow. Preserve iOS back swipe and native system gestures.

- **Discover:** Discover → Search → Results ↔ Map → Provider profile. Emergency entry branches directly to separate Veterinary Emergency and Animal Rescue/Welfare directories.
- **Pets:** pet list → pet profile → add/edit and care/reminder forms; account required.
- **Saved:** saved list → provider profile; account required.
- **You:** account, settings, privacy; provider application only if approved.
- **Account:** one auth route receives a pending action (such as Save), authenticates, then returns to that action/context. Public browsing/contact never redirects through auth.
- **Modals/sheets:** only short, dismissible filter/location choices. Search, profiles, results, forms, and directories are pushed routes.
- **Provider application:** self-service only, conditional on approval; no admin approval UI in the consumer app.

Deep links for public provider profiles are appropriate once canonical IDs/URLs are agreed. Auth callbacks require an app scheme/universal-link decision. [Expo Router core concepts](https://docs.expo.dev/router/basics/core-concepts/).

## State and data fetching

- Local component state: focus, temporary selections, open/closed controls, draft filter values.
- Route params: query, category, filters, and result view when state must survive navigation.
- Server state: providers/services/reviews, saves, pets, care records, reminders.
- App-wide client state: Supabase session only, through one context/provider. Do not mirror server data there.
- Location: manual/current selection in the Discover route flow initially; persist globally only if user research justifies it.

**TanStack Query is justified** for shared provider list/map/profile queries and personal-data mutations. It supplies request deduplication, in-memory cache, cancellation, bounded retries, and invalidation without a second hand-built cache. Keep query functions in the owning feature. Do not add Redux, Zustand, MobX, or an event bus.

Do not add persistent offline cache initially. Retain in-memory results only with a visible stale/offline state. Never present cached Open Now/24/7 as current. Retry only transient failures, not authorization or validation errors.

## Supabase client and auth

Use one `@supabase/supabase-js` client with project URL and publishable key. These values are visible in the app and are not authorization; RLS and grants protect data. Current Supabase Expo guidance uses `expo-sqlite/localStorage/install` for persistent React Native auth sessions. Prefer this compatible path over custom crypto storage code; do not log sessions or cache pet health/documents locally. Review at-rest session risk before launch. [Supabase Expo quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native).

Auth is optional and starts only when the user chooses a personalized action. Select the sign-in method and app callback/deep-link before implementation. Auth does not replace RLS.

Access classes:

- **Anon read:** published provider catalog, categories, services/pricing, public reviews, and curated emergency directory only; no public writes.
- **User-owned:** profile, pets, pet health/vaccination/care/reminders, and favorites scoped by `auth.uid()`.
- **Provider self-service:** own application and allowed submitted fields only; pending data is never public.
- **Privileged:** verification, publication, moderation, emergency directory maintenance, and approval occur through trusted admin/server processes.

No Supabase Realtime in V1: no approved live collaboration/chat/booking status requires it. Full policy details are in `DATABASE.md`.

## Forms and validation

Start pet profile forms with native controls/local state and small pure validators for real fields. Enforce integrity again in database constraints and RLS. Do not add a form/schema package before requirements settle.

Provider application is not approved for V1. If approved, evaluate React Hook Form plus a schema validator (Zod is a candidate) only if multi-step draft preservation, arrays, or conditional fields make local form state error-prone. Client validation is usability, not security.

## Maps and location — deferred until map slice

MapLibre React Native + MapTiler are planned for the future map slice, deferred until that slice. No map SDK is installed or implemented. Validate Metro Manila coverage, platform behavior, attribution, and cost before implementation. Provider coordinates must be source-tracked; providers without coordinates can remain in list results.

Request foreground location only in response to a user action. Manual Metro Manila area selection works without GPS. V1 plots Pawximity provider coordinates and opens external directions; no turn-by-turn navigation, geocoding/Places search, clustering, or heatmaps until justified.

## Images and storage

Use Supabase Storage; no separate image service.

- **Approved provider media:** public bucket only after review. Public bucket reads bypass read RLS; never put drafts there.
- **Pet photos:** private bucket; owner-only read/write/delete.
- **Pending provider media and verification documents:** private bucket; applicant and authorized reviewer only. Documents are always private.
- Restrict size/type, generate object paths, check ownership and application state in Storage RLS, and verify uploads server-side before publication.
- Use short-lived signed URLs for authorized private viewing; treat them as bearer links, never durable records. Promote approved files through a trusted server action, not a client service key.

Start with React Native image support; add Expo Image when remote image caching/loading is implemented. Defer image/document pickers until upload scope is approved. [Supabase Storage buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals), [Storage RLS](https://supabase.com/docs/guides/storage/security/access-control).

## Environment configuration

Create later: gitignored `.env` and `.env.example` containing names/dummy values only.

- Client-safe: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Never put service-role/secret keys, DB passwords, signing keys, or admin credentials in `EXPO_PUBLIC_*`, app bundle, or source control.
- Keep Edge Function secrets in Supabase; use EAS environment profiles for build configuration if adopted.
- Native map API keys in binaries are not secrets: restrict by app ID, API, quota, and billing alert. Server-side map keys stay server-side.
- Missing config should fail with a clear, non-sensitive message.

No env files are created in this pass.

## Error, loading, and offline

Use query state plus a small shared error-to-message mapping. Feature screens provide recovery actions; do not build an error framework.

- Loading: stable progress; preserve existing results when safe.
- Empty: distinguish first-use from no matches and offer one useful action.
- Error: keep query/form state and retry transient failures.
- Offline: use `expo-network` state to distinguish disconnected devices from server errors. Connectivity does not prove the backend is healthy. No persistent cache initially; in-memory results must be labeled stale.
- Location denied/unavailable: keep manual area selection; do not reprompt repeatedly.
- Auth-required action: explain, preserve intent, and resume after auth.
- Emergency data: state when current availability/contact freshness cannot be guaranteed; never label stale data Open/24/7.

## Testing and quality

Bootstrap checks: `tsc --noEmit`, Expo-compatible ESLint, `npx expo-doctor` after native dependency changes, and focused tests.

- Jest/`jest-expo` for meaningful pure rules (search/filter mapping, reminder dates, validation, formatting).
- React Native Testing Library for account gates, shared states, and accessible actions where component behavior warrants it.
- Supabase CLI/pgTAP tests for grants, RLS, provider self-approval prevention, and private Storage before exposure.
- A small Android device smoke suite for public discovery, external actions, auth return, and reminders; verify iOS before release. No snapshots for every screen or massive test suite.
- ESLint from bootstrap; Prettier is optional, add only if the team wants a separate formatter.

## Performance rules

- Images: real/compressed assets, dimensions reserved, lazy-load galleries, no full-resolution image in result rows.
- Lists: start with `FlatList`, stable keys, pagination, bounded pages; use FlashList only after measured need.
- Maps: only current result markers; cluster only if real density requires it; avoid remount on list/map switch.
- Search: cancel superseded queries and debounce after network/device testing; don't fetch per keystroke without reason.
- Supabase: select needed columns, paginate, index actual filters/ownership joins, avoid N+1 requests.
- Rendering: preserve tab state; memoize only measured hotspots; never mirror query data in global state.
- Cache: memory only first; define freshness/privacy before persistent offline storage.

## Dependency review (Ponytail)

Future bootstrap classification; nothing is installed in this pass.

| Dependency/tool | Class | Reason or condition |
|---|---|---|
| Expo SDK + React Native + TypeScript | REQUIRED | Approved platform; use matched SDK versions. |
| Expo Router | REQUIRED | Approved file-based navigation and nested tab stacks; included by template. |
| `@supabase/supabase-js` | REQUIRED | Approved data/auth client. |
| `react-native-url-polyfill` | JUSTIFIED | Included in Supabase's current Expo React Native setup for URL support; verify necessity against SDK-provided globals at bootstrap. |
| `expo-dev-client` | JUSTIFIED | Production-style native development build. |
| `expo-sqlite` | JUSTIFIED | Supported persistent session storage adapter. |
| `@tanstack/react-query` | JUSTIFIED | Shared server data/cache/mutations across flows. |
| `expo-location` | REQUIRED | User-initiated location and map recenter. |
| `expo-network` | JUSTIFIED | Distinguish offline UI from API/server errors; connectivity is only a hint. |
| `expo-notifications` | JUSTIFIED | Only if reminders need scheduled local notifications. |
| `expo-image` | JUSTIFIED | Add when real remote imagery needs better cache/loading. |
| ESLint + Expo config | REQUIRED | Catch common app errors from bootstrap. |
| Prettier | DEFER | Add only if the team needs a separate formatter. |
| Jest + `jest-expo` | JUSTIFIED | Add once meaningful logic exists. |
| React Native Testing Library | JUSTIFIED | Add for behavior/accessibility tests of real components. |
| Supabase CLI + pgTAP | REQUIRED | Validate grants/RLS/storage policies when schema exists. |
| EAS Build / EAS CLI | JUSTIFIED | Use cloud builds for iOS when local macOS/Xcode is unavailable; service/account/budget are open. |
| Map SDK (`react-native-maps`, Expo Maps, or Mapbox) | DEFER | Choose one only after field test and cost review. |
| React Hook Form | DEFER | Only if provider onboarding is approved and form complexity warrants it. |
| Zod/schema validation | DEFER | Add only after field rules and shared-schema benefit are known. |
| Image/document picker | DEFER | Upload scope and provider application are not yet approved. |
| Redux/Zustand/MobX | AVOID | No concrete global client-state need. |
| Supabase Realtime | AVOID | No live V1 use case. |
| Analytics SDK | DEFER | No approved KPI, consent, or retention requirement. |
| FlashList | DEFER | `FlatList` first; profile before replacing. |
| Custom crypto/session adapter | AVOID | Hand-rolled auth encryption adds risk; use supported storage and review threat model. |
| Turn-by-turn navigation SDK | AVOID | V1 opens external directions. |

## Analytics

No analytics SDK at bootstrap. Decide success measures, consent, retention, and privacy first. If approved, start with coarse events: category selected, search submitted (not query/location), provider profile opened, external action type opened, account action completed. Exclude pet health, documents, precise location, emergency content, phone numbers, and free text.

## Decision register

| Decision | Recommendation | Reason | Status |
|---|---|---|---|
| Expo version | SDK 58 stable; recheck latest patch | Current stable line, RN 0.88/React 19.3, iOS 27 lifecycle support. | APPROVED |
| React Native | SDK-matched 0.88; don't override | Expo packages target its SDK's RN version. | APPROVED |
| Router | Expo Router, four nested tab stacks | Matches UX and supports native/deep-link navigation. | APPROVED |
| TypeScript | Expo base, strict mode | Strong checks without custom config framework. | APPROVED |
| Build | Development client; Android local, cloud iOS if needed | Native dependencies and cross-platform checks. | APPROVED |
| Structure | Routes + co-located feature modules | Avoids empty conventional folders. | APPROVED |
| Client state | Local state/route params/auth context | No general store requirement. | APPROVED |
| Server state | TanStack Query | Shared requests/mutations justify cache and invalidation. | APPROVED |
| Supabase client | One `supabase-js`, publishable key | Approved backend; public key is not authorization. | APPROVED |
| Session storage | Expo SQLite localStorage initially | Supported path, no custom crypto. | OPEN — review at-rest threat |
| Auth method | Supabase Auth | Exact sign-in/callback method unknown. | OPEN |
| Forms | Native first; form library if complex application approved | Simplicity and conditional feature scope. | APPROVED |
| Validation | Pure client checks + database constraints | Trust-boundary integrity without premature schema lib. | APPROVED |
| Maps | Compare SDKs; field-test Metro Manila | Different cost, coverage, and iOS/Android rendering. | OPEN |
| Public storage | Approved provider media only | Public reads bypass RLS. | APPROVED |
| Private storage | Pet photos, pending uploads, verification docs | Protect user/provider data. | APPROVED |
| Verification | Trusted admin/server only | Providers cannot self-approve. | APPROVED |
| Realtime | None | No V1 live feature. | REJECTED |
| Analytics | No SDK initially | KPI/privacy requirements not approved. | DEFERRED |
| Testing | Typecheck, lint, Doctor, focused tests | Practical gates tied to real behavior. | APPROVED |
| Images | Native first; Expo Image if remote caching warrants | Avoid premature package. | APPROVED |
| Offline cache | In-memory only initially | Avoid stale emergency data and private local copies. | APPROVED |
| OTA updates | Wait for release channels/ownership | Not needed for initial development. | DEFERRED |
| Admin review UI | Separate privileged system/process | Different trust boundary. | OPEN — operations choice |

## APPROVED

Safe for bootstrap: SDK 58 stable with SDK-matched RN/React, Expo Router, strict TypeScript, feature-co-located structure, four tab stacks, one Supabase client, optional auth, RLS-first access, TanStack Query, public/private Storage separation, no self-approval, no Realtime, and baseline quality checks.

## OPEN

Auth method/callback, session storage threat model, supported OS floor, map vendor, provider application and admin workflow, data roles/policies, review eligibility/moderation, emergency data operator, pet-data ownership/retention, reminders/notifications, analytics/privacy, EAS/budget/signing, and app IDs.

## DEFERRED

Persistent offline cache, OTA, complex form/schema library, global store, uploads until approved, map clustering/layers, navigation SDK, analytics SDK, error-monitoring SaaS, and premature list optimization.

## REJECTED

Service-role keys in app; client-controlled admin/verification roles; public pet/document buckets; frontend-only authorization; provider self-approval; Realtime without a live use case; Redux/Zustand without global state needs; AI search; native booking/payment; in-app turn-by-turn navigation.

## References checked 2026-11-16

- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [SDK 58 release](https://expo.dev/changelog/sdk-58), [Expo Router](https://docs.expo.dev/router/introduction/), [development builds](https://docs.expo.dev/develop/development-builds/introduction/).
- [Supabase Expo quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Storage access](https://supabase.com/docs/guides/storage/security/access-control).
- [Expo Maps](https://docs.expo.dev/versions/v58.0.0/sdk/maps/), [`react-native-maps`](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/), [Google pricing](https://developers.google.com/maps/billing-and-pricing/pricing), [Mapbox pricing](https://docs.mapbox.com/ios/maps/guides/pricing/), [Apple MapKit](https://developer.apple.com/documentation/mapkit).
