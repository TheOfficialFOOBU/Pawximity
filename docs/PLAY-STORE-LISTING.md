# Google Play listing

## App name

Pawximity — Pet Care & Vet Finder PH

## Short description

Find pet care, manage pet reminders, and reach emergency directories.

## Full description

Find pet care closer to home with Pawximity, a Philippines-first directory for veterinary clinics, groomers, pet pharmacies, boarding, and daycare. Search by service and area, view provider details, and contact providers using your phone, maps, or their external booking links.

Keep your pet details, care notes, and reminders in an offline Digital Pet Passport on your device. Set care reminders and return to your saved providers. Reach separate veterinary emergency and animal rescue and welfare directories without an account.

Browse public listings without signing in. Account and cloud backup are optional. Your location is used only if you choose Near me; coordinates stay on your device. Pet photos are optional and remain on your device. Pawximity has no advertising or ad-tracking SDKs. Optional cloud sync is protected with owner-scoped access controls. Provider details and availability can change, so contact a provider to confirm.

Coverage depends on maintained directory data and varies by area. The current bundled import source describes 7,336 candidate records; this is not a verified live-provider count. Do not replace this wording with “10,400+” until the published, deduplicated directory has been counted and its coverage verified.

## Google Play Data Safety answers

These selections describe the app behavior documented in [PRIVACY-POLICY.md](PRIVACY-POLICY.md). Recheck them against the release build and all included SDK behavior before submitting. Google requires developers to disclose required data types sent off-device, including transfers made by included SDKs; service-provider transfers can be exempt from the user-visible “shared” declaration when they meet Google’s definition. See [Google Play’s Data safety form guidance](https://support.google.com/googleplay/android-developer/answer/10787469).

### Data collection and security

- **Does the app collect or share required user data types?** Yes.
- **Is data encrypted in transit?** Yes for account and cloud-backup requests to Supabase over HTTPS. MapTiler requests use HTTPS in the app configuration; confirm the release network behavior.
- **Can users request deletion?** Yes. In-app account deletion is available under You → Cloud Backup & Account. Users without app access can request deletion using the developer contact email on the Play listing.
- **Independent security review:** No claim is made here; select No unless an independent review has actually been completed.

### Data types and use

| Play data type | Collected | Shared | Optional | Purpose | Policy basis |
| --- | --- | --- | --- | --- | --- |
| Personal info — Email address | Yes, when the user opts into Cloud Backup & Account | No, except Supabase processing the account service | Yes | Account management | Optional account and sign-in codes |
| Personal info — Name | Yes, when entered for the owner profile and synced | No, except Supabase processing cloud backup | Yes | App functionality, account management | Owner name in account metadata |
| Personal info — Other personal info (home area) | Yes, when entered and synced | No, except Supabase processing cloud backup | Yes | App functionality | Owner home area in account metadata |
| App activity — Other user-generated content (pet details, care notes, reminders, saved provider IDs) | Yes, only when the user chooses Sync | No, except Supabase processing cloud backup | Yes | App functionality | Optional cloud sync; local-only until synced |
| App activity — Other user-generated content (provider suggestion fields) | Yes, when the user submits a suggestion | No, except Supabase moderation and abuse-prevention processing | Yes | App functionality, fraud prevention/security | Optional shop suggestions and hashed rate-limit identifier |
| Device or other identifiers (hashed account or network identifier) | Yes, only for submitted provider suggestions | No, except Supabase abuse-prevention processing | Yes | Fraud prevention, security, and compliance | Private rate-limit table |

Do not select collection for local-only pet/profile/reminder/saved-provider data or local photo URIs unless the release build sends them off-device. Map requests send ordinary network metadata, including IP address, to MapTiler under MapTiler’s policy; validate the exact Play form classification and whether this is a service-provider transfer for the production MapTiler account before submission. Calls, directions, websites, and booking links are handled by the external app or service the user opens.

## Release configuration notes

- Android application ID: `com.pawximity.app`
- Current app version: `0.1.0` (`versionCode`: `1`). Increment `versionCode` for every Play upload.
- `android.edgeToEdgeEnabled` is intentionally omitted: the installed Expo SDK 58 prebuild plugin says the setting is no longer available and Android 16 makes edge-to-edge mandatory.
- Only foreground location is requested for the optional Near me action. Photo access is optional. No background location, camera, microphone, or broad storage permission is intentionally requested.
- EAS uses named `preview` and `production` environments. Configure `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and `EXPO_PUBLIC_MAPTILER_KEY` in EAS environments. These client-visible values are not privileged secrets; never put service-role credentials in the app or `eas.json`.
