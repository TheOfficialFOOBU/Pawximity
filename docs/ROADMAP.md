# Pawximity Roadmap

This roadmap follows approved V1 priorities and the technical sequence. No dates are implied.

## Current: immediate audit fixes

- The Expo Router app shell, shared theme tokens, Supabase client, and migrations `0001` and `0002` exist.
- Resolve the four remaining audit fixes: provider verification/data freshness and launch taxonomy/coverage; emergency directory operations; review eligibility/moderation; account lifecycle and personal/pet data retention/deletion.

## Before expanding integrations

- Confirm the supported Android/iOS OS floor and application IDs/scheme.
- Confirm who owns Expo/EAS access, signing, build costs, and iOS device/simulator verification.
- Recheck SDK 58 stable patch status and project Node version at bootstrap.

These decisions inform the next implementation slices.

## Before each integration or feature

- Auth: confirm sign-in method, callback domain, session-storage threat review, account lifecycle, and deletion behavior.
- Supabase schema: resolve open data ownership/privacy decisions before adding migrations beyond `0001` and `0002`.
- Maps: MapLibre React Native + MapTiler are planned for the future map slice; defer map implementation until that slice and confirm coverage, cost, API restrictions, and billing owner then.
- Provider application: decide V1 inclusion and approval operations before exposing or building that flow.
- Analytics: decide KPI, consent, and retention before adding an SDK; it remains deferred otherwise.

## Next implementation slices (after decisions)

1. Complete the four immediate audit fixes.
2. Review the existing Expo Router shell and establish quality checks; verify Android and iOS behavior.
3. Complete Supabase grants, RLS, storage boundaries, and database tests from approved data decisions before connecting real data.
4. Implement approved V1 slices in product priority order.

## Deferred

Provider application/admin workflow until approved; map SDK until the map slice; analytics until KPI/privacy decisions; persistent offline cache, realtime, native booking/payments, OTA updates, and all V2 features.
