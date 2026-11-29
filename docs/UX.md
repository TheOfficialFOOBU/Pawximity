# Pawximity UX Specification

## Purpose and use context

Pawximity serves Filipino dog and cat furparents across Philippine cities, municipalities, and provinces. The primary context is a person using an iOS or Android phone one-handed, sometimes outdoors or on a variable connection, to find local care quickly, manage owner and pet information, or reach urgent help. Finding a suitable provider in under 30 seconds is a usability goal, not a promise of inventory or service response.

The nationwide area picker and nationwide provider coverage are separate things: users can choose **All Philippines** or search Philippine provinces, cities, and municipalities; results show only maintained, real inventory. Never imply that providers exist in an area when none are listed.

The visual and component source of truth is [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). Sample people and provider names below are layout fixtures from [PRODUCT.md](PRODUCT.md), never seeded production records.

## Experience principles

1. Keep public discovery, provider profiles, and both emergency pathways usable without signing in or granting precise location.
2. Make the selected geographic scope and trust evidence visible and honest.
3. Keep the next useful action reachable one-handed, with at least 48pt/48dp targets on iOS and Android.
4. Preserve long Filipino provider and place names through wrapping; do not clip or destructively truncate them.
5. Distinguish veterinary emergency care from animal rescue and welfare support in language, layout, icon, and action.
6. Ask for optional personal details and photos only where they support an owner-selected task.

## Navigation and shared layout

Four persistent top-level destinations: **Discover, Pets, Saved, You**. Emergency is not a tab. Use the platform's expected tab, back, modal, keyboard, safe-area, and system-gesture behavior. Keep one primary vertical scroll per screen. Fixed floating navigation and action bars reserve equivalent content inset so the last row can scroll clear of them.

Preserve query, selected area, applied filters, list/map choice, and list scroll when returning from a provider profile. At a 320pt compact width, wrap the full fixture names and reflow paired controls. Increase gutters on larger phones/tablets and constrain long text measure. Honor iOS Dynamic Type and Android font scaling without clipping controls, actions, labels, or dates.

## Discover floor plan

One vertical scroll, with this exact hierarchy:

1. **One-row header:** Pawximity wordmark on the leading side; a compact, labeled **All Philippines** / selected-area picker on the trailing side. No second greeting row.
2. **Search field:** full-width, clearly labeled, directly below the header, with search icon and an example hint such as “Search vets, grooming, and more”. The hint is not the only label.
3. **Signature editorial hero:** a broad lagoon-ink feature surface, one direct display headline and a short useful line, followed by one primary action into discovery. The composition feels specific to Pawximity and uses no stock provider imagery, fake counts, or eyebrow/kicker label.
4. **Four active V1 categories:** Veterinary, Grooming, Pet Pharmacy, Boarding & Daycare. At phone width arrange as a balanced two-by-two group or compact two-row rail that keeps all labels readable and tappable. Use a clear category icon and visible text per entry. Training is excluded.
5. **Emergency help:** two visually distinct, directly actionable pathways with equal clarity: **Veterinary Emergency** and **Rescue & Welfare**. Explain the difference in one short line each. Do not merge them under one ambiguous emergency control.
6. **Optional real local content:** only show a real, relevant published section when the selected scope has inventory. Do not leave empty section shells or “zero providers” cards on first launch.

No decorative empty-search boxes. If a selected scope truly has no discoverable inventory, state this once in the relevant result context, explain the selected area, and offer area broadening or retry. Keep the rest of Discover useful and visually complete.

## Area selection

The picker opens a searchable, accessible Philippine location selector. It begins at **All Philippines** and supports the maintained nationwide hierarchy of provinces, cities, and municipalities. The user can choose an area manually and does not need to grant location permission. Keep the current selection visible and distinguish it from device location; a chosen city is not a live GPS fix.

If a locality has no matches, offer its parent province where available and **All Philippines**. Location permission is requested only after an explicit current-location/recenter action; denying it leaves manual selection intact. The area taxonomy and provider coverage must come from maintained sources, never fabricated entries.

## Results floor plan

### Shared controls

1. **One-row header:** a labeled “‹ Results” back action at leading edge and current Area Picker at trailing edge.
2. A compact unified search field beneath it, retaining the submitted query.
3. A single **List | Map** segmented control, List selected by default. Do not stack category chips into multiple rows.
4. Show only relevant category/filter controls, wrapping before hiding any selection. Keep active query, scope, and filter context recoverable.

### List mode

Each provider row is an opaque, crisp scan surface. Its reading order is:

- Category icon badge at the identity edge.
- Full provider name in prominent interface type; allow two or more lines.
- One inline metadata row with readable category and honest trust badges: **Verified** or **Community-listed**. Verification requires approved evidence; community listing must not resemble a verification seal.
- Location fallback line showing the most specific known locality and province, e.g. city/municipality plus province. If only a broader location is known, say so plainly; never imply a street address or precise distance.
- Real service, price, hours, or availability detail only when maintained and supported. Omit unknown facts.

Fit the exact layout fixtures, including punctuation and complete names (not production records):

- Baluarte des Animales — Alaminos City, Pangasinan · Veterinary · Community-listed
- 'Hello Pets' & Food Products Trading — Quezon City, Metro Manila · Pet Pharmacy · Community-listed
- Cats & Dogs Veterinary Clinic — Lingayen, Pangasinan · Veterinary · Verified

No provider photo means category mark on a designed field, never stock or AI-generated substitute. Use a single selected state per row and keep the row action target at least 48pt/48dp.

Show one no-results state in the list body, with current area/query context and direct actions to revise search, clear relevant filters, broaden area, or retry as applicable. Network errors preserve the entered context and offer retry.

### Map mode

Use a full-bleed MapTiler map rendered with MapLibre. Show the same result set and filters as List. Draw distinct category-aware custom pins; pair shape/icon with color so color is not the only category key. Place pins only at real, sufficiently precise provider coordinates; never substitute a city or province centroid.

Selecting a pin opens one floating frosted preview card with provider name, inline category and trust, location fallback, and a clear action to open Provider Profile. It is lifted above MapLibre attribution, any bottom navigation, and the device safe-area inset. The map keeps an always-visible List switch and an accessible list equivalent for every result. All map controls and pins remain reachable and do not conflict with system gestures.

If some providers lack coordinates, keep them in List and clearly disclose partial map coverage. Device location is optional and only requested by an explicit current-location action. A manually selected area must never be presented as current location or used to imply exact distance. Map attribution remains visible and unobscured.

## Provider Profile floor plan

One vertical scroll, public without authentication. Keep the navigation row compact. Present content in this order:

1. Back control and provider identity. Use a real, provider-approved cover photo when available; otherwise use a designed category field/mark. Never use generic stock imagery.
2. Provider name, category icon/badge, and inline **Verified** or **Community-listed** badge. Keep full name and trust wording visible.
3. Location block with available barangay, city/municipality, province, and address detail. Omit unknown address fields.
4. **Services** section with service names and tabularly aligned prices in Philippine pesos only when real and current. Unknown prices are omitted or explicitly marked unavailable; do not estimate.
5. Hours, availability, review/rating evidence, and freshness context only when supported by reliable data. Never invent or imply real-time status without it.
6. About and additional contact details where available.

A safe-area-aware bottom action bar offers **Call** and **Directions** when valid phone/address or coordinates exist. Each is a labeled 48pt/48dp+ action that hands off to the device's external app. An external booking/site link may be shown when supplied and clearly identified as leaving Pawximity. Hide unavailable actions rather than rendering dead slots. Reserve scroll clearance for the bar and keyboard/system insets; it must not cover information or screen-reader focus.

## Pets and care reminders

Pets is personalized and requires an account. When signed out, explain briefly that signing in lets the user manage their pets and reminders, with clear **Sign in** and **Create account** actions. Preserve the intended destination through authentication.

Signed-in Pets screen:

1. Owner summary with optional photo/avatar, **Camille Reyes · Quezon City** as a layout fixture, and a direct profile-edit action.
2. Pet list with direct add-pet action. Each item has an optional pet photo, name, species, breed, age, and weight as available.
3. Pet detail for **Mochi · Shih Tzu · 3 yrs · 5.4 kg** as a fixture: optional photo avatar, concise metadata, care notes, and only owner-entered or otherwise supported care/vaccination information.
4. Interactive reminder control for **Anti-Rabies Booster · Due Dec 15** as a fixture. State the reminder and due date in text, with a visible accessible completed/due state. Keep date/weight values in tabular numerals where useful.
5. Add/edit pet flow permits saving without a photo. Photo selection is optional, previewable, replaceable, and removable; describe meaningful images for assistive technology.

These examples are not real account data. Do not invent health guidance or records. Ask for notification permission only when the user enables a reminder; if denied, keep the in-app reminder visible and explain that system notifications are unavailable.

## Saved

Saved providers require an account. The signed-out screen briefly explains saving and links to Sign in/Create account; discovery remains reachable. The signed-in list reuses Results provider rows and their trust/location hierarchy. An empty saved state provides one clear return to Discover. Do not add collections, counts, or dashboard metrics.

## You / Account & Profile

Signed-out view:

1. Short account introduction and optional profile benefit.
2. **Sign in** and **Create account** actions.
3. A clear route back to public Discover. No forced sign-in wall on app launch or emergency paths.

Signed-in view:

1. Editable owner profile with optional avatar, name, and city/area. Layout fixture: **Camille Reyes · Quezon City**.
2. Sync status grouped with the profile: **Synced**, **Syncing**, or **Needs attention**, only when confirmed by actual sync state. A failure includes retry/recovery; never claim completion early.
3. Settings grouped once by purpose: profile/account; reminders/notifications; privacy; help/about. Each control appears in only one place; avoid duplicate profile or notification controls.
4. Sign out and account deletion, when supported, in a separated account-actions area. Deletion semantics and confirmation must be approved before implementation.

Registration/sign-in uses an OTP flow: choose the approved delivery destination, enter the code in clearly labeled fields, allow paste/autofill, and provide visible resend, expiry, edit-destination, and recovery states. Keep channel and timing copy truthful to the configured authentication service. After success, return the user to the intended action and show sync status separately from authentication. The specific OTP channel, account provider, verification policy, photo storage/retention, privacy copy, and deletion behavior remain product decisions; this layout does not approve backend behavior.

## Emergency directories

Both directories are public and open directly from Discover without account creation or precise location. Keep the pathway name and selected area visible.

- **Veterinary Emergency:** veterinary providers only; prioritize provider name, veterinary/emergency context, location, and immediate valid Call/Directions actions.
- **Rescue & Welfare:** rescue/welfare organizations or services only; show help type, contact route, coverage area, and address/directions only where meaningful.

Show “Open”, “24-hour”, hours, or filters only when source and freshness support them. When appropriate, advise users to call and confirm before traveling. Empty and error states retain the pathway and area and offer area change/retry. Never fabricate hotlines, official affiliation, response times, or rescue availability. Emergency red is reserved for veterinary urgency; rescue remains visibly distinct.

## Shared states and accessibility

- Loading preserves query, area, scroll context, and form entries. Match progress feedback to the expected wait and avoid flashing for near-instant work.
- Empty states explain what is missing and give one or two useful next actions. Do not duplicate empty messages across a screen.
- Errors state the cause when known, keep user input, and offer retry or correction. Do not discard entered profile/reminder data on recoverable failure.
- Offline/stale data is labeled with age when known. Never present stale hours or availability as live.
- Pressed feedback is immediate and does not move surrounding layout. Motion is interruptible and respects OS reduced-motion settings.
- All interactive controls are at least **48pt on iOS and 48dp on Android**, with visible names, roles, and selected/expanded/disabled states. Keep sensible separation between targets.
- Normal text pairings must meet **4.5:1** per [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md); verify actual composed overlays and any changed opacity. Meaningful icon and control boundaries meet non-text contrast requirements.
- Use system text scaling without clipping provider names, emergency labels, dates, prices, or actions. Reading order follows the visual hierarchy.
- Decorative icons are hidden from assistive technology; meaningful images have useful text alternatives. Announce important loading/result/error updates without stealing focus.
- Color never carries trust, emergency, reminder, selection, or error meaning alone.
- Map provides an equivalent accessible list route; no essential task depends on a gesture or map pin.
- Respect notches, status/navigation bars, gesture insets, keyboard/IME, iOS back-swipe, and Android predictive back. Fixed overlays must not obscure content or focus.

## Acceptance criteria for the foundation

- The first Discover viewport contains a single-row wordmark/area header, search, signature hero, and the four V1 categories without an account prompt.
- Veterinary Emergency and Rescue & Welfare are separate, public pathways and never persistent tabs.
- Results support a shared List/Map result set, complete fixture-name wrapping, explicit trust state, and location fallback.
- Map supports real-coordinate pins only, MapLibre attribution, accessible list alternative, and a legible floating preview above safe areas.
- Provider Profile presents real identity/evidence, services and supported prices, plus only valid external Call/Directions actions.
- Pets and You show optional owner/pet photos, accessible fallbacks, account entry, and honest sync/reminder states.
- All described targets meet 48pt/48dp minimum, safe areas are respected on both platforms, and listed text pairings meet 4.5:1.
- No screenshot, mock, code, database, or production inventory is created in this documentation foundation pass.

## Open decisions before implementation

Provider data/verification and freshness ownership; emergency directory sourcing and safety copy; OTP delivery channel, rate limits, and account lifecycle; owner/pet photo storage and retention; pet-care fields and reminder notification policy; area-taxonomy maintenance; localization; map SDK/MapTiler configuration, attribution, and location policy; and device/content QA coverage. Product decisions must be resolved before the relevant behavior ships.
