# Pawximity Privacy Policy

**Pawximity legal information:** [Privacy Policy & Account Deletion](PRIVACY-POLICY.md) | [Terms of Use & Disclaimers](TERMS-OF-USE.md)

**Last updated: December 4, 2026**

Pawximity helps people discover pet care in the Philippines. Browsing the directory and emergency information does not require an account. This policy describes data handled by the Pawximity mobile app.

## Information and storage

- **Optional account:** If you choose Cloud Backup & Account, Pawximity uses your email address for one-time sign-in codes. Supabase Auth manages the account.
- **Local information:** Your owner name and home area, pet details and care notes, care reminders, and saved provider records are stored in SQLite on your device. A manually selected discovery area is used to filter directory results.
- **Emergency directories:** The latest successfully loaded public emergency directory entries are cached in SQLite on your device for offline access. Cached contact and availability details may be outdated; call to confirm.
- **Shop suggestions and listing reports:** Shop name, category, address, city, and optional phone number from a suggestion are sent to Supabase and stored as an unpublished draft for moderation. A listing report stores the reported listing name and ID and the selected issue type for review. A hashed account or network identifier is used in a private rate-limit table to help prevent spam in both flows.
- **Optional location:** If you choose **Near me**, Pawximity requests foreground location permission to center the map and sort the currently loaded providers by distance. Your coordinates stay in temporary app memory, are not saved to your account or device storage, and are never sent to Pawximity servers. You can continue browsing by area without granting permission. Location access is not used in the background.
- **Optional photos:** Owner and pet photos are optional. The app stores the selected photo URI on your device; photos are not uploaded during cloud sync. Deleting the Pawximity account does not delete photos from your photo library.
- **Optional cloud sync:** When you choose Sync, Pawximity backs up pet details, reminders, and saved provider IDs to Supabase. Your owner name and home area are stored in Supabase account metadata. Photos and local notification identifiers are not synced. Cloud records are protected by owner-scoped database policies.
- **Maps:** Map screens request map styles and tiles from MapTiler. Map requests include ordinary network metadata, such as your IP address, and information needed to serve the requested map tiles. MapTiler processes these requests under its own [privacy policy](https://www.maptiler.com/privacy-policy/).
- **External actions:** Calls, directions, provider websites, and booking/contact links open the relevant phone, maps, browser, or other app. Those services handle information under their own policies.

## Advertising and tracking

Pawximity does not include advertising or advertising-tracking SDKs.

## How we protect information

Pawximity sends account and cloud-backup requests to Supabase over HTTPS. Row-level security restricts synced pet, reminder, and saved-provider records to their signed-in owner. Authentication sessions are stored using the platform's secure storage.

## Retention and account deletion

Local information remains on your device until you remove it, delete the app, or use account deletion. Synced information remains associated with your account until you delete that account.

### Delete in the app

1. Open **You**.
2. Open **Cloud Backup & Account** and sign in to the account you want removed.
3. Choose **Delete Account & Cloud Data**.
4. Review and confirm the request in both confirmation steps.

Pawximity deletes the signed-in auth account and its cloud pet, reminder, and saved-provider rows, then clears the local SQLite pet, reminder, saved-provider, owner-profile, and sync-status records and signs you out. Local photo files and items in your device photo library are not deleted.

### Request deletion by email

If you cannot access the app, email the developer contact address shown on the Pawximity Google Play listing from the email address used for your account. Include **Account and data deletion request** in the subject and ask for deletion of your Pawximity account and associated synced data. Do not include a sign-in code or password. Public directory browsing does not require an account.

## Open Data & Map Attributions

Map tiles and rendering: © MapTiler and © OpenStreetMap contributors.

Directory sources: OpenStreetMap (ODbL), Overture Maps Foundation (CDLA-Permissive-2.0), and Foursquare Open Places (Apache 2.0).

## Policy access

This policy is available in the app under **You → Care Reminders & Directory Info → Privacy Policy & Data Deletion**. The same Markdown document can be published through GitHub Pages and linked from the Google Play Console.
