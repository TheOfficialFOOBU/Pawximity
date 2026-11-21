# Pawximity UX Architecture

This document defines the V1 mobile information architecture and interaction recommendations from the approved product scope, UI/UX Pro Max mobile guidance, Taste visual critique, and Ponytail simplicity review. Items under **Open decisions** still need product-owner judgment; **Deferred decisions** are intentionally postponed until implementation or data is available.

## Product and platform constraints

- Philippines-wide area selection and discovery; provider availability depends on published inventory. Android-first development with Android and iOS supported.
- Browsing, search, provider profiles, maps, calling, directions, and external booking do not require an account.
- Accounts are required for saved providers, pets, reminders, reviews, and personal information.
- Persistent bottom navigation has exactly four tabs: Discover, Pets, Saved, You.
- Emergency is not a fifth tab. Veterinary Emergency and Animal Rescue/Welfare remain distinct.
- Booking is external-first. Native booking and payments are out of V1.

## Application navigation

### Top-level tabs

1. **Discover** — search, categories, provider results, map/list, emergency entry.
2. **Pets** — account-gated pet profiles and care information.
3. **Saved** — account-gated saved providers.
4. **You** — account, personal information, settings, privacy, and reminders/notifications. No provider application entry is exposed under the current approved scope; see **Provider onboarding** below.

Use labeled icon-plus-text tabs with a clear selected state. Keep tab roots and their navigation state when switching tabs. Push primary journeys such as search, results, profiles, and emergency directories within the owning tab's navigation so back behavior is predictable and users can reach the four core tabs. Use modal presentation only for short, dismissible choices such as a filter or location selector when it fits native platform behavior; do not put primary journeys in nested modal stacks.

### Emergency entry

On Discover, show a compact, clearly labeled **Emergency help** group near the search/category area with two direct destinations: **Veterinary Emergency** and **Rescue & Welfare**. Selecting either goes straight to its separate directory, without an intermediate chooser screen. Neither pathway is represented as a persistent tab. Keep emergency access focused and low-tap, and reachable from Discover without requiring account creation. The pathways must retain separate datasets, filters, copy/content, and visual identities. Search may also accept emergency-related category/service terms, but it must not merge the two directories.

**Open:** final placement and exact entry wording, to be reviewed with ChatGPT against the safety and prominence trade-off.

## Discover

### Hierarchy and content order

1. Location context and a control to change area.
2. Search entry.
3. Service categories from the approved provider taxonomy.
4. Emergency help entry with the two separate pathways.
5. Nearby providers when a usable location/area is selected.
6. Further provider discovery sections only when supported by real inventory and an approved ranking rule.

Do not invent a fixed category list. Do not show a “Popular” or “Recommended” ranking until its data and ranking method are defined. Missing inventory should not be filled with fabricated providers.

### Location

Show the active area in the Discover header. Offer nationwide results plus curated Philippine city/province quick picks and direct entry for a city, municipality, province, or barangay. Ask for device location only after the user chooses “Use my location” or a location-dependent action; do not block first launch or browsing with a permission prompt. State when results use a manually selected area or nationwide coverage. Do not claim precise distance without a location basis.

### Scrolling

Use one primary vertical scroll for Discover, with ordinary in-flow sections. Keep the tab bar available. Avoid nested vertical scroll containers, auto-rotating content, and carousels that hide important options. Preserve the location/search context while the user browses; exact sticky behavior is deferred until device testing.

## Search

### Entry and matching

Search opens from the Discover search field and receives focus with the native text keyboard. V1 search matches provider names, categories, services, and locations using ordinary text matching. No AI or semantic search, personalization, or chatbot behavior.

Search suggestions and recent searches are optional, simple conveniences rather than required V1 surface area. While the field is empty, show recent searches when available and a clear action; a first-use state can show categories as direct search starts. As the user types, show matching categories, services, providers, and locations as labeled suggestions. Selecting a suggestion applies the query/filter and opens results. Keep suggestions understandable without relying on icons alone.

Recent search history is a convenience, not a requirement to create an account. Provide a clear-history action. Do not add complex persistence. Persistence duration and whether history is local-only are open privacy decisions; default recommendation is local and user-clearable unless product requirements specify otherwise.

### Search states

- **Loading:** retain the entered query and show stable progress without a flickering indicator.
- **No matches:** state that no providers matched; offer clear query, remove filters, or choose a related category/area only when real alternatives exist.
- **Error:** preserve the query and offer retry.
- **Offline:** explain that current results may be unavailable or stale; show cached results only when their age/source can be communicated reliably.
- Do not silently broaden or reinterpret a query.

## Results

### Default presentation and provider row hierarchy

Use a vertical list as the default results view. Provide a clearly labeled List/Map switch and preserve query, filters, location, and reasonable scroll position when switching.

Each provider result should prioritize, in order:

1. Provider name and category/service match.
2. Verification state when verified through the approved process.
3. Rating and review count when real, eligible review data exists.
4. Open/availability state only when current data supports it.
5. Area/distance with its location basis.
6. Relevant service and price information when supplied.
7. Save control for signed-in users; a sign-in prompt only when an unauthenticated user chooses Save.

Use photography only when a real provider asset is available and relevant; otherwise use the approved neutral treatment, never fake or stock provider imagery. Illustration fallbacks are primarily for categories and empty states. Keep one consistent provider result pattern; do not nest cards or add a separate decorative card for each metadata field.

### Filters and sorting

Common V1 filters are **Distance**, **Rating**, **Open Now**, **Available Today/Tomorrow**, **Pawximity Verified**, and **Price**. These are a shared filter vocabulary, not a universal filter set. Show a filter only when reliable underlying data supports it for the current category and result set, and show category-specific filters only when they are relevant to that category. Do not build a universal filter framework or imply that every category supports every filter.

- **Distance** requires a reliable location basis. Do not offer distance filtering or sorting from a manually selected area as if it were precise GPS distance.
- **Rating** requires real, eligible review data.
- **Open Now** requires reliable, sufficiently fresh hours.
- **Available Today/Tomorrow** requires a reliable availability source; do not derive it from hours alone.
- **Pawximity Verified** appears only where the approved verification process has produced a verified result.
- **Price** requires reliable provider pricing data; do not show a price filter where pricing is unknown or incomplete.

Show active filter state and provide a one-action clear/reset. Unknown data remains unknown: omit unsupported filters and values rather than substituting defaults, ranges, or guesses. In emergency directories, include 24/7 and current-open filtering only when source data supports the distinction. Default ranking rules are an open product/data decision; do not label the default order “popular” or “best” without evidence.

### Result states

- **Initial loading:** stable skeleton rows that preserve the list structure; announce result updates to assistive technology without moving focus.
- **Refreshing/filtering:** retain existing results until replacements arrive where safe, with progress feedback.
- **Empty:** explain that no providers match the selected area/query/filters; offer clear filters, edit query, or change area.
- **Error:** preserve search/filter state and offer retry.
- **Offline:** distinguish cached/stale results from current inventory; never present stale Open Now status as current.
- **Unavailable provider data:** omit unsupported fields rather than inserting blanks or guessed values.

## Map

Map is an alternate representation of the same result set, not a separate discovery system. Markers represent only providers in the current query and filter result set. Selecting a marker highlights it and opens a compact provider preview with the same essential identity, trust, availability, and price cues as the list row. Selecting the preview opens the provider profile. A visible List control returns to the synchronized results list.

Providers without coordinates remain available in the list results but must not receive guessed map markers. Do not plot them at an area centroid, city center, or any other approximate point. When some results cannot be mapped, the map communicates that limited coverage/location state clearly rather than implying complete coverage. Manual location selection is an area, not the user's current position; label it accordingly and never present it as false GPS precision or precise distance.

Provide a labeled recenter/current-location control, but request permission only after an explicit location action. If permission is denied or location is unavailable, keep manual area selection available and explain the active area. The map must have an equivalent accessible list route; markers cannot be the only way to reach a provider. Avoid requiring drag gestures for essential actions and do not hijack system back/swipe gestures.

Use simple individual markers initially. Clustering, marker animation, and advanced map layers are deferred until actual inventory density and map provider are known.

**Open:** map SDK/provider, exact marker design, and clustering threshold.

## Provider profile

### Above the fold

The profile top section explicitly prioritizes provider imagery (the gallery/lead image), provider name, Pawximity Verified status (only when truly verified), rating/review count (when real, eligible data exists), distance with its location basis (or area when distance has no reliable basis), open state/hours (when reliable), and the primary action. Keep the visual evidence, trust signals, status, and primary action connected near the top so the provider is immediately legible and actionable; the exact layout may adapt to screen size and content instead of forcing every element into a rigid single viewport. Omit unsupported fields rather than filling them with placeholders or guesses, and do not place a forced sign-in wall before the primary action.

### Content order

1. Identity and trust summary: provider gallery/imagery, name, verification, rating/reviews, distance/area, and open state when available.
2. Primary action: external booking link when one exists; otherwise the most applicable contact action.
3. Secondary actions: Call, Directions, Website, and other Contact methods only when available.
4. Services and pricing.
5. Availability/hours with freshness or caveat appropriate to the source.
6. Reviews and rating details.
7. About/provider information.
8. Location and directions.

The gallery is manually browsable with visible position/controls and no autoplay.

Do not render unavailable actions. External booking opens the provider's destination and should be labeled as leaving Pawximity. If the booking destination is absent/unavailable, provide the available Call, Contact, Website, or Directions fallback. Keep profile content in one scroll; no sticky CTA bar is specified for V1 so it does not compete with the tab bar or obscure content.

**Open:** rating calculation/display and verification badge meaning are governed by moderation and verification product decisions.

## Pets

Pets is account-gated because profiles and care information are personalized. If signed out, show a concise explanation of the account benefit and a sign-in/create-account action; return the user to Pets after successful authentication.

For signed-in users:

- **Pet list:** clear pet identity and a direct add-pet action. Empty state explains the value of adding a pet and offers one primary action.
- **Pet profile:** one scroll with pet identity and grouped sections for health information, vaccinations, reminders, and care history. Do not add tabs or a dashboard of metrics without demonstrated need.
- **Health information:** show only user-authorized/supported fields; do not imply diagnosis or create clinical guidance.
- **Vaccinations:** show recorded entries and due/reminder state only from actual user/provider data.
- **Reminders:** create/edit and show upcoming/completed status; request notification permission at the point the user enables a reminder, with a usable in-app fallback if permission is declined.
- **Care history:** chronological entries with source/context where available; do not fabricate history.

**Open:** health fields, who can create/update records, medical-data retention, and whether care history can include provider-submitted records.

## Saved

Saved is account-gated. Signed-out users see a short explanation and authentication action. Signed-in users see a simple provider list using the same provider row hierarchy as results. The empty state links back to Discover. Do not add folders, collections, tags, or filters in V1; reconsider only if real saved-list volume demonstrates a need.

## You

You contains account status, personal information, settings, privacy controls, and reminder/notification settings. Use a simple grouped settings list rather than a dashboard. Keep sign-out and account deletion discoverable; account deletion behavior and backend policy must be defined before implementation.

A **For providers / Apply to list** entry is a proposed location for provider self-service onboarding. It is not currently authorized for V1: do not expose this entry or build the flow until V1 inclusion and operational ownership are explicitly approved.

## Emergency directories

### Shared principles

Both pathways are public and low-friction: no account wall, no location-permission wall, no booking flow, and no chatbot. Show the active area and manual area control. Keep critical information and call/directions actions visible. Open/24/7 state appears only when supported by reliable, sufficiently fresh provider data. State that hours can change and users should call to confirm before travel. Do not imply that the directory is a substitute for professional emergency care or official rescue services.

If the area/filter has no entries, explain that clearly and allow area/filter changes. On error, preserve the chosen pathway and area and offer retry. Offline, distinguish unavailable current information from saved/cached details; never promise cached contact details are current.

### A. Veterinary Emergency

Show veterinary emergency providers only. Prioritize provider identity, veterinary/emergency designation, current-open or 24/7 status when supported, location, and immediate Call and Directions actions. Include a 24/7 filter and current-open filter only when source data is reliable. Search/location changes must not switch the user into the rescue/welfare directory.

### B. Rescue & Welfare

Show animal rescue/welfare organizations or services only. Prioritize organization/service identity, the type of assistance, contact method, coverage area, current availability/24/7 when supported, and directions where a physical destination is meaningful. Do not assume every rescue service accepts walk-ins or has a public address. Keep contact and availability caveats explicit.

**Open:** source, geographic coverage, inclusion criteria, on-call/escalation expectations, and safety wording for both emergency directories. Do not publish unverified emergency contacts or invent local hotlines.

## Provider onboarding — conditional; not authorized for implementation

**Provider onboarding/application is CONDITIONAL and is NOT currently authorized for implementation.** It is not currently approved V1 scope. Do not build or expose application screens, document uploads, approval status, or provider application entry points (including any entry in You) until V1 inclusion and operational ownership are explicitly approved.

The planning content below is retained for a future decision only. It does not authorize implementation.

If provider applications are approved for V1, the proposed self-service journey is:

**Apply → Business Info → Category → Location → Services → Pricing → Photos → Documents → Submit → Pending → Approved/Rejected**

Use a clear step label, preserve entered values when moving back, validate each step inline, and identify required versus optional fields. Explain document purpose and handling before upload. Submission ends in a pending state with a reference/status view; the provider can see status and any action requested. Approved/rejected status and any follow-up must come from an authorized admin decision.

Provider self-service and internal admin review are separate products and permissions. Do not place approval controls in the provider app. Admin review tooling, document requirements, draft persistence, rejection reasons, and resubmission rules remain open; this document does not authorize building them.

## Account strategy

Never force account creation for browsing, search, profiles, maps, directions, calling, or external booking. Gate only the personalized action that needs identity. Explain why an account is needed, preserve the user's intended action/context, and return them to it after authentication. Do not interrupt browsing with repeated account prompts.

## Reusable UX state strategy

- **Loading:** preserve layout and entered state; use quiet skeleton/progress matched to expected wait; announce meaningful async updates without stealing focus.
- **Empty:** state what is absent and give the smallest useful next action; distinguish first-use empty from no search matches.
- **Error:** plain-language cause when known, retry where useful, preserve user input, and avoid exposing implementation details.
- **Offline:** show a clear offline state; label any cached data and its age if known. Do not present stale availability as live.
- **Permission denied:** explain the feature impact and provide manual location or another available path; link to system settings only where that is the necessary next step.
- **Unavailable location:** retain manually selected area and label its scope; never block browsing.
- **Unavailable provider data:** omit or label unknown values; do not guess hours, price, distance, verification, ratings, or service availability.
- **Unavailable external booking:** offer available contact/site/directions alternatives; do not show a dead booking button.
- **Authentication-required action:** prompt at the action point, explain the benefit, preserve context, and return after sign-in.

## Accessibility acceptance criteria

- Native touch targets are at least 44 pt on iOS and 48 dp on Android. This satisfies the product's 44×44 minimum while following each native platform recommendation. Leave practical spacing between adjacent controls.
- Use the approved type scale, allow system text scaling, and verify large text does not clip, overlap, or hide actions.
- Normal text contrast is at least 4.5:1; large text and meaningful non-text controls meet applicable 3:1 contrast criteria. Color is never the only status cue.
- Every control has a descriptive accessible name, role, and relevant state (selected, disabled, expanded). Decorative imagery is hidden from assistive technology; meaningful provider imagery has useful text alternatives.
- Screen-reader order follows the visual/content hierarchy. Announce result counts, loading completion, and errors as concise status updates without moving focus. On route changes, focus the new screen title/content; when returning from a prompt, restore the initiating control/context.
- Map results have an equivalent labeled list. No critical action depends on a map gesture, swipe, color, or icon alone.
- Respect Android font scaling and iOS Dynamic Type. Avoid truncating provider names, emergency status, and primary actions.
- Respect reduced-motion/system motion preferences. No autoplay, decorative loops, or animation required to understand state.
- Honor safe areas and keep fixed navigation/actions from obscuring content or screen-reader/keyboard focus. Preserve native back and system gestures.

## Usability acceptance criterion — 60 seconds to action

A representative user should be able to go from Discover to initiating an appropriate action (Call, Directions, or External Booking) in approximately 60 seconds without creating an account. Validate the flow against representative tasks: a normal service search, category discovery, a location-unavailable/manual-location path, and emergency access. Keep account, permission, and other steps to those necessary for the task; do not add unnecessary account or permission steps.

This is a usability acceptance criterion, not a request to add analytics, tracking, or instrumentation.

## Taste visual critique — concrete refinements

- Make the provider and its real photography the visual subject where it improves discovery; keep image treatment consistent and avoid stock imagery that could be mistaken for the actual provider.
- Let typography and whitespace establish hierarchy. Use Fraunces for display headings and DM Sans for interface and body text rather than adding display treatments to routine list content.
- Reserve the green accent for primary actions and meaningful selection; use emergency coral only for emergency context. Do not add new palette colors or gradients.
- Use cards only where separation improves scanning (provider results/previews); present the rest as clear sections on the warm background/surface. Avoid card-within-card layouts and decorative floating controls.
- Keep imagery editorial and calm, not a collage. Use category/empty-state illustrations sparingly and consistently.
- Keep interaction feedback brief and platform-native. Avoid entrance choreography, parallax, autoplay, glass effects, and motion that competes with task completion.
- Preserve a warm, premium, quietly playful personality through content, real imagery, and consistent spacing rather than decorative effects.
- Specific corner radii, image proportions, and component surface treatments remain open until design review; do not fabricate token values in this pass.

## Ponytail simplicity review

Keep the four-tab shell and the required discover/search/results/profile flow. Use one provider-row pattern across list and map preview, one list/map switch, one shared state language, one account gate per personalized action, and one grouped pet profile scroll. Do not add a fifth tab, separate emergency home tab, dashboard, provider collections, advanced sort/filter suite, map layers/clustering, AI search, chatbot, floating action system, animation framework, or admin app. Do not build provider onboarding unless V1 inclusion is approved. These omissions reduce complexity without removing approved V1 pillars, safety distinctions, or accessibility paths.

## Approved UX decisions

- Four top-level tabs remain Discover, Pets, Saved, You.
- Emergency is entered from Discover through direct Veterinary Emergency and Animal Rescue/Welfare actions; each opens its distinct directory and emergency is not a persistent tab.
- Discover/search/profiles/maps/contact actions are public; account gates occur only on personalized actions.
- List is the initial results representation; Map is a synchronized alternate view.
- Booking is external-first with available contact/directions fallbacks.
- Veterinary emergency and rescue/welfare results remain separate, with current/open status shown only when supported by reliable data.
- Common filters (Distance, Rating, Open Now, Available Today/Tomorrow, Pawximity Verified, Price) appear only when reliable data and category relevance support them; do not build a universal filter framework.
- A representative user can reach an appropriate action from Discover in approximately 60 seconds without account creation.
- Accessibility acceptance follows the criteria above, including platform-specific touch minimums and dynamic text.

## Open decisions requiring product-owner judgment

- Exact emergency entry wording/placement and safety copy.
- Provider verification criteria, provider data sourcing/freshness, ranking/relevance rules, and availability confidence.
- Per-category filter availability and the reliable data/freshness thresholds for availability, pricing, distance, and ratings.
- Search history persistence/privacy; location default and exact area taxonomy.
- Review eligibility/moderation and rating display.
- Emergency directory operators, coverage, source quality, 24/7 definition, escalation expectations, and safe contact wording.
- Provider onboarding V1 inclusion, business/document requirements, approval turnaround, rejection/resubmission rules, and administrative workflow.
- Health information fields, record ownership, retention, reminder capabilities, and notification policy.
- Account/authentication provider, personal data, deletion, and privacy details.
- Map SDK/provider and any location/data costs.
- Localization, language, currency, and final accessibility QA targets.

## Deferred until implementation/testing

- Exact screen layouts, breakpoints, safe-area measurements, and scroll/sticky behavior.
- Map marker appearance, clustering threshold, and map/list gesture details.
- Search debounce/timing and ranking implementation.
- Loading skeleton geometry, animation tokens, focus APIs, and platform-specific behavior details.
- Photo aspect ratios, radii, icon family/size tokens, and component specifications.
- Offline cache policy, freshness TTLs, and stale-data presentation based on the selected backend/data source.
- Usability validation on real Android and iOS devices, including large text, screen readers, denied permissions, poor connectivity, and emergency flows.

## Rejected ideas

- Permanent Emergency tab: conflicts with the approved four-tab navigation and makes an exceptional flow occupy persistent navigation.
- Intermediate emergency chooser screen: adds a tap before either urgent directory when two direct actions can keep the pathways distinct.
- Single combined emergency directory: would blur veterinary care and animal rescue/welfare into different service types.
- AI/semantic/chat search: explicitly outside V1 and adds complexity to a conventional discovery task.
- Mandatory sign-in to browse or contact a provider: conflicts with the approved browse-first model and adds friction to urgent actions.
- Native booking/payment, adoption, pet-friendly places, community, and advanced personalization: explicitly future scope.
- “Popular”/“Best” ranking without data and a defined method: risks misleading users and creating fabricated trust.
- Universal filter frameworks, or filters without reliable supporting data: imply capabilities and values the product cannot honestly provide.
- Fabricated provider imagery or generic stock imagery presented as the provider: misrepresents the actual business.
- Dense dashboard, nested cards, map layers, animated markers, floating controls, autoplay galleries, and decorative motion: add complexity without meeting an approved need.
