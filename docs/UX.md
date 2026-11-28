# Pawximity UX Specification

## Experience principles

1. A useful nearby-care action should take under 30 seconds in representative discovery tasks.
2. Discovery and urgent help are immediately available; registration never blocks public care discovery.
3. Make area scope and trust evidence visible and honest.
4. Design for one-handed use, 48pt/48dp+ targets, safe areas, and scalable text on iOS and Android.
5. Keep urgent veterinary care distinct from animal rescue and welfare support.
6. Handle long Filipino provider names and locations through wrapping, not destructive truncation.

## Global navigation and layout

Four top-level destinations: Discover, Pets, Saved, You. Use native platform navigation behavior and labeled destinations. Emergency entry points live on Discover; emergency is not a tab. Use one primary scroll per screen, with content insets that clear the floating tab bar and system safe areas. Preserve back stack, query, area, filters, and list scroll when returning from provider detail.

At a 320pt-wide compact viewport, prioritize content width and wrapping; do not force the example provider names onto one line. On larger widths, expand gutters and constrain readable text measure instead of stretching dense rows. System text scaling must reflow cards and actions.

## Discover floor plan

One vertical scroll, in this order:

1. **Single-row header:** Pawximity wordmark at leading edge; nationwide Area Picker pill at trailing edge. The area picker reads “All Philippines” initially or the selected Philippine area. No second greeting/header row.
2. **Search:** full-width labeled search field, immediately below header.
3. **Signature hero:** one warm, distinctive card with a concise service-discovery prompt and one action into category/results discovery. No invented stats or generic stock photo.
4. **Four-category grid/strip:** Veterinary, Grooming, Pet Pharmacy, Boarding & Daycare. Use custom category iconography and visible labels. No Training.
5. **Emergency Help section:** two separate, direct pathways in this order or equal prominence:
   - Veterinary Emergency — veterinary clinics/services for urgent animal medical care.
   - Rescue & Welfare — organizations/services for animal rescue or welfare support.
   Give each clear label and distinctive iconography. Never combine into one “Emergency” destination.
6. **Optional published local content:** only if real, relevant inventory exists. Do not render decorative empty sections or stray empty states.

No blank card or empty-state placeholder appears on first launch. If provider inventory is genuinely empty, show one useful discovery-level explanation with area selection or retry path, without duplicating empty states across each section.

## Area selection

Area Picker supports All Philippines plus available Philippine region/province/city/municipality values. Searchable selection is keyboard/screen-reader accessible. Preserve manual selection if location permission is denied. Ask for precise location only after an explicit location action. Clearly distinguish selected area from current device location. If a selected locality has no results, offer a clear path to broaden to province or All Philippines.

The authoritative nationwide taxonomy and exact levels depend on the maintained area catalog; no unavailable location should be fabricated.

## Results floor plan

### Shared header and controls

1. **Single-row header:** “‹ Results” back control at leading edge and Area Picker at trailing edge.
2. Compact search field beneath the header, preserving the submitted query.
3. A two-option List | Map segmented toggle, with List selected initially.
4. Category/filter controls only when they apply to the current result set; avoid stacked vertical pill rows.

### List mode provider card

Each scannable card follows this order:

- Category icon badge beside provider identity.
- Full provider name, wrapping across lines when needed.
- One inline metadata line: category label plus honest trust state (“Verified” or “Community-listed”). Do not make community-listed look verified.
- Location line: city/municipality and province, or the most specific known location followed by province. If only broader location is known, state the fallback plainly.
- Relevant service/price/availability detail only when real, supported, and current.
- No fabricated photo: use custom category iconography when provider photo is absent.

Layout-fit examples (not production inventory): Baluarte des Animales; 'Hello Pets' & Food Products Trading; Cats & Dogs Veterinary Clinic; Cebu Pet Wellness Center. Test the full names without clipping.

No-results state appears once in the list body and explains the active area/query/filter. Offer edit search, clear relevant filters, or broaden area. Network errors preserve query and area and offer retry.

### Map mode

Map shows the same query and filtered providers as List. Use custom, category-aware pins; do not use category color as the sole distinction. Pin selection opens one frosted preview card containing provider name, category, trust state, and location; tapping it opens Provider Profile.

- Only providers with real coordinates receive pins. Never place a provider at an approximate city/province centroid.
- Keep a visible List control and an accessible list equivalent for all map results.
- Place the preview card safely above MapLibre attribution and above bottom safe-area/tab-bar insets. Map controls and pins must remain reachable.
- If some providers lack coordinates, disclose that map coverage is partial and keep them in List.
- Manual selected area must not be described as precise current location or exact distance.
- Request device location only after an explicit recenter/current-location action. Denial leaves manual area selection usable.

### Provider profile

One scroll, no forced authentication. Floor plan:

1. Back/navigation row.
2. Provider image only if it is a real provider image; otherwise a designed category icon/field, never stock.
3. Provider name, category, and inline trust state.
4. Full address/location; preserve barangay/city/province details when available.
5. Prominent Call and Directions actions, only when valid contact/location data exists. External booking/site/contact may appear when available and clearly opens outside Pawximity.
6. Services and prices, with unknown values omitted.
7. Hours/availability and freshness caveat only when supported.
8. Reviews/ratings only with valid data and disclosed count/context.
9. About and additional contact details.

No blank action slots and no unsupported trust, price, hours, distance, rating, or availability. Do not let sticky controls obscure content.

## Pets and care reminders

Pets is account-personalized. Signed-out state explains the value of an account and presents welcoming Sign in and Create account actions. Preserve intended destination on return.

Signed-in floor plan:

1. Owner card: optional owner avatar, “Camille Reyes · Quezon City” as layout fixture, profile details and edit action.
2. Pet list/card(s): optional photo avatar; name; species/breed/age/weight metadata; direct add-pet action.
3. Pet detail: “Mochi · Shih Tzu · 3 yrs · 5.4 kg” as a layout fixture, grouped care notes, supported health/vaccination records, and reminders.
4. Interactive reminder pill: “Anti-Rabies Booster · Due Dec 15” as layout fixture, with due/completed state conveyed by label and accessible state as well as color.
5. Add/edit flows allow a pet with no photo. Photo upload is optional, previewable, replaceable/removable, and has an accessible description.

Do not present sample owner/pet text as seeded production data. Do not add health claims or records the user did not enter or authorize. Request notification permission only when the user enables a reminder; if denied, retain an in-app reminder path and explain the limit.

## Saved

Signed-out: concise explanation and Sign in/Create account. Signed-in: provider rows reuse the Results hierarchy. Empty saved state has one path back to Discover. No collections or dashboard metrics.

## You / Account & Profile

Signed-out: welcoming account introduction with clear Sign in and Create account actions. Keep browsing discoverable.

Signed-in floor plan:

1. Owner avatar preview/upload, optional; profile details for name and city/area with edit affordance.
2. Cloud sync status in plain language: current, syncing, or needs attention, with retry/recovery when needed. Never claim sync completion before confirmed.
3. Grouped app settings: account/profile, notifications/reminders, privacy, and help/about as available.
4. Sign out and account deletion in a distinct, deliberate account-actions area. Deletion behavior must be defined before implementation.

Authentication must provide visible field labels, inline recovery-oriented errors, password-manager/autofill support and paste, and preserve the user's place after success. Account provider, photo storage/retention, privacy policy, and deletion semantics remain open product decisions.

## Emergency directories

Both pathways open directly from Discover and remain public, usable without account or precise location permission. Header identifies the pathway and current selected area. Show only directory information with maintained sources.

- **Veterinary Emergency:** veterinary providers only; prioritize provider name, emergency/veterinary context, location, and immediate Call/Directions actions.
- **Rescue & Welfare:** rescue/welfare organizations or services only; show assistance type, contact route, coverage area, and physical address/directions only when meaningful.

Open/24-hour labels and filters appear only if source and freshness justify them. State that hours can change and recommend calling to confirm before travel. Empty results explain the selected area and offer area change/retry. Errors preserve pathway and area. Never invent official affiliation, hotline, or response promise.

## Shared states and interaction

- Loading preserves layout and user-entered state; use progress suited to the wait.
- Empty states say what is absent and offer the smallest useful next action. Avoid duplicate empty messages.
- Errors explain cause when known, keep query/form state, and offer retry or correction.
- Offline state identifies stale/cached data and age when available; never show stale open status as live.
- Unavailable optional provider fields are omitted or explicitly marked unknown.
- Press feedback is immediate and does not shift layout. Animations are interruptible, brief, and disabled/reduced per OS preference.
- Destructive changes require clear consequences and confirmation; preserve data on recoverable errors.

## Accessibility acceptance

- Minimum touch target: 48pt on iOS and 48dp on Android throughout Pawximity; preserve safe-area and system gesture insets.
- Normal text contrast is at least 4.5:1 using the approved pairings in DESIGN-SYSTEM.md. Meaningful icons/control boundaries meet applicable non-text contrast requirements.
- Use system text scaling/Dynamic Type without clipping provider names, emergency labels, dates, or actions.
- Controls expose accessible names, roles, selected/expanded/disabled states. Decorative icons are hidden from assistive tech; meaningful photos have useful alternatives.
- Reading order follows screen hierarchy; loading/error/result updates are announced without stealing focus.
- Color is never the only signal for emergency, trust, reminder, or error state.
- Map has an equivalent accessible list route. No essential action depends on a gesture, map pin, or color alone.
- Respect Reduce Motion and Android Remove Animations. No autoplay or decorative motion.

## Open decisions before implementation

Provider data operations and verification; emergency directory sources/safety wording; authentication and account lifecycle; owner/pet photo storage; pet-care data model/reminder notification policy; nationwide taxonomy ownership; localization; map SDK; and final QA devices/content. This UX specification does not authorize code changes.
