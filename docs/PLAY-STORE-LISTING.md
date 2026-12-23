# Google Play listing

## App name

Pawximity — Pet Care & Vet Finder PH

## Short description

Find pet care, manage pet reminders, and reach emergency directories.

## Full description

Find pet care closer to home with Pawximity, a Philippines-first directory for veterinary clinics, groomers, pet pharmacies, boarding, and daycare. Explore 10,400+ imported candidate provider records from public datasets; coverage and record quality vary by area. Search by service and area, view provider details, and contact providers using your phone, maps, or their external booking links.

Keep your pet details, care notes, and reminders in an offline Digital Pet Passport on your device. Set care reminders and return to your saved providers. Reach separate veterinary emergency and animal rescue and welfare contact directories without an account.

Browse public listings without signing in. Account and cloud backup are optional. Your location is used only if you choose Near me; coordinates stay on your device. Pet photos are optional and remain on your device. Pawximity has no advertising or ad-tracking SDKs. Optional cloud sync is protected with owner-scoped access controls. Provider details and availability can change, so contact a provider to confirm.

The 10,400+ figure is the combined number of candidate rows in the bundled Overture, OpenStreetMap, and Foursquare imports. It is not a deduplicated count of verified, currently operating providers. Contact providers to confirm current details and availability.

## Google Play Data Safety answers

Use these steps for the Play Console **App content → Data safety** form. They follow [PRIVACY-POLICY.md](PRIVACY-POLICY.md). Recheck them against the release build and included SDK behavior before submitting. Google requires developers to disclose required data types sent off-device, including transfers made by included SDKs; service-provider transfers can be exempt from the user-visible “shared” declaration when they meet Google’s definition. See [Google Play’s Data safety form guidance](https://support.google.com/googleplay/android-developer/answer/10787469).

### Data collection and security

- **Does the app collect or share required user data types?** Yes.
- **Is data encrypted in transit?** Yes for account and cloud-backup requests to Supabase over HTTPS. MapTiler requests use HTTPS in the app configuration; confirm the release network behavior.
- **Can users request deletion?** Yes. In-app account deletion is available under You → Cloud Backup & Account. Users without app access can request deletion using the developer contact email on the Play listing.
- **Independent security review:** No claim is made here; select No unless an independent review has actually been completed.

### Data types and use

Select **Personal info → Email address**, **Personal info → Name**, **Personal info → Other personal info (home area)**, **App activity → Other user-generated content** for synced pet details/care notes/reminders/saved IDs and submitted provider suggestions, and **Device or other identifiers** for the hashed suggestion rate-limit identifier. Mark each as collected, optional, and for the purposes in this table. Mark Shared **No** only if Supabase is acting as Pawximity’s service provider under Google’s definition. The policy says MapTiler receives request metadata including IP address; confirm the applicable Play data type and collection/sharing declaration with the MapTiler account terms before submitting.

| Play data type | Collected | Shared | Optional | Purpose | Policy basis |
| --- | --- | --- | --- | --- | --- |
| Personal info — Email address | Yes, when the user opts into Cloud Backup & Account | No, if Supabase qualifies as a service provider | Yes | Account management | Optional account and sign-in codes |
| Personal info — Name | Yes, when entered for the owner profile and synced | No, if Supabase qualifies as a service provider | Yes | App functionality, account management | Owner name in account metadata |
| Personal info — Other personal info (home area) | Yes, when entered and synced | No, if Supabase qualifies as a service provider | Yes | App functionality | Owner home area in account metadata |
| App activity — Other user-generated content (pet details, care notes, reminders, saved provider IDs) | Yes, only when the user chooses Sync | No, if Supabase qualifies as a service provider | Yes | App functionality | Optional cloud sync; local-only until synced |
| App activity — Other user-generated content (provider suggestion fields and listing reports) | Yes, when the user submits a suggestion or report | No, if Supabase qualifies as a service provider | Yes | App functionality, fraud prevention/security | Suggestions are moderated; reports store the listing and issue type for review |
| Device or other identifiers (hashed account or network identifier) | Yes, only for submitted provider suggestions or reports | No, if Supabase qualifies as a service provider | Yes | Fraud prevention, security, and compliance | Private rate-limit table |

Do not select collection for local-only pet/profile/reminder/saved-provider data or local photo URIs unless the release build sends them off-device. Calls, directions, websites, and booking links are handled by the external app or service the user opens.

## App Content answers

1. **Ads:** No. The app has no advertising or ad-tracking SDKs.
2. **App access:** Public browsing, provider profiles, and emergency directories need no account. Account-only features (cloud backup and personalized account data) do. In Play Console choose the option indicating some features require access, then provide reviewer instructions and a working test account if requested. Never submit an invented credential.
3. **Target audience and content:** Answer the age-group and IARC content-rating questionnaires from the actual release build and approved audience decision. The product specification does not set a target age, so this guide does not guess one.
4. **Privacy policy:** Add the publicly reachable URL for `docs/PRIVACY-POLICY.md` after publishing it; the repository path itself is not a valid Play URL.
5. **Account deletion:** Declare that accounts can be deleted in-app and provide the externally hosted deletion-request URL if the console requests one. The policy currently documents email-based deletion requests but does not define a standalone web page; publish one before claiming a web deletion link.

## Android permission disclosure

`app.json` explicitly lists `INTERNET`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, and `VIBRATE`. Coarse and fine foreground location are optional and used on-device only after the user chooses Near me; coordinates are not sent to Pawximity servers. `INTERNET` supports directory and map requests. `VIBRATE` supports notification/haptic behavior. Confirm the merged manifest of the final AAB, including permissions contributed by Expo plugins, before declaring the final list in Play Console.

## Release configuration notes

- Android application ID: `com.pawximity.app`
- Current app version: `0.1.0` (`versionCode`: `1`). Increment `versionCode` for every Play upload.
- `android.edgeToEdgeEnabled` is intentionally omitted: the installed Expo SDK 58 prebuild plugin says the setting is no longer available and Android 16 makes edge-to-edge mandatory.
- Only foreground location is requested for the optional Near me action. Photo access is optional. No background location, camera, microphone, or broad storage permission is intentionally requested.
- EAS uses named `preview` and `production` environments. Configure `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `EXPO_PUBLIC_MAPTILER_KEY` in EAS environments. These client-visible values are not privileged secrets; never put service-role credentials in the app or `eas.json`.
