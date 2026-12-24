# Pawximity Design System

## Product and visual thesis

Pawximity helps Filipino pet owners find nearby care and reach urgent help. The interface is an **Operate** experience: location, provider identity, trust evidence, and the next useful action stay clear at a glance. The design works one-handed on iOS and Android, in Philippine cities and municipalities, indoors and outdoors, and across variable connections.

### Visual direction: Alabaster and Carbon Spatial System

Use a clean Alabaster canvas in Light mode and deep Carbon in Dark mode, with crisp elevated cards, Slate-Ink typography, and Emerald-Teal brand accents. Create hierarchy through whitespace, type, clear surface contrast, and restrained elevation. Keep the composition contemporary, calm, and direct. Use coral only for veterinary urgency and keep category colors distinct and accessible.

Cards use an elevated surface with a 1px hairline border: `rgba(15, 23, 42, 0.07)` in Light mode and `rgba(255, 255, 255, 0.08)` in Dark mode. Use spacing and tonal fills to group content; reserve separators for meaningful distinctions. Keep shadows subtle. Frosted translucent material is limited to floating controls and bottom-sheet modal surfaces. Use an opaque fallback whenever blur compromises legibility or performance.

No stock or generated imagery may imply a real provider, pet, or person. Provider imagery is real and approved or absent. Category marks and silhouette fallbacks are clean vector forms, never emoji. Color does not carry meaning alone.

## Tokens

Three token layers remain the contract: **primitive** values, **semantic** aliases, then **component** roles. Hex values below are primitives; screen specifications use semantic and component names. These are the approved Light and Dark palettes. Appearance defaults to System and can be set to Light or Dark in You settings.

### Color primitives and semantic roles

| Primitive | Value | Semantic role | Use |
|---|---|---|---|
| Alabaster | `#F6F7F5` | `surface.canvas` | Main screen background |
| Pure White | `#FFFFFF` | `surface.elevated` | Cards, inputs, readable panels |
| Slate-Ink | `#0F172A` | `ink.primary` | Primary text |
| Slate Secondary | `#475569` | `ink.secondary` | Supporting text on light surfaces |
| Emerald-Teal | `#0D9488` | `accent.brand` | Brand tint; use accessible semantic action color for text/fills |
| Action Teal | `#0F766E` | `action.primary` | Text accents and primary action fills |
| Primary Teal Tint | `#CCFBF1` | `surface.primary` | Selected controls and category tint |
| Marigold | `#92400E` | `accent.marigold` | Warm emphasis and category tint |
| Marigold Tint | `#FEF3C7` | `surface.marigold` | Warm supporting surface |
| Cobalt | `#1D4ED8` | `accent.cobalt` | Informational/navigation accent |
| Urgent Coral | `#C93B2B` | `status.veterinaryEmergency` | Veterinary emergency only |
| Deep Marigold Ink | `#201307` | `ink.onMarigold` | Text/icons on Marigold |

### Dark appearance primitives and semantic roles

| Primitive | Value | Semantic role | Use |
|---|---|---|---|
| Carbon | `#090D0C` | `surface.canvas` | Main screen background |
| Charcoal | `#131A19` | `surface.elevated` | Cards, inputs, readable panels |
| Crisp White | `#F8FAFC` | `ink.primary` | Primary text |
| Slate Secondary | `#CBD5E1` | `ink.secondary` | Supporting text |
| Emerald | `#34D399` | `action.primary`, `accent.teal` | Primary action and selected state |
| Marigold | `#FCD34D` | `accent.marigold` | Warm emphasis |
| Cobalt | `#93C5FD` | `accent.cobalt` | Informational/navigation accent |
| Urgent Coral | `#FF897D` | `status.veterinaryEmergency` | Veterinary emergency only |
| Primary tonal surface | `#12382D` | `surface.primary` | Teal category and selected controls |
| Marigold tonal surface | `#3A3017` | `surface.marigold` | Warm supporting surface |
| Cobalt tonal surface | `#172B43` | `surface.cobalt` | Informational supporting surface |
| Emergency tonal surface | `#3B2421` | `surface.emergency` | Urgent veterinary supporting surface |

Dark mode preserves the same semantic roles and category assignments. Use Carbon foregrounds (`#090D0C`) on bright action fills; do not put off-white labels on bright emerald, marigold, cobalt, or coral accents.

Category color assignments are stable: Veterinary `action.primary`; Grooming `accent.marigold`; Pet Pharmacy `accent.cobalt`; Boarding & Daycare `status.veterinaryEmergency` used as a category tint only when paired with its category label and icon. Category tint is not an urgency indicator. Animal Rescue uses `action.primary` and remains distinct in wording and icon from veterinary emergency.

### Verified normal-text pairings (WCAG AA)

Ratios use WCAG relative luminance for the exact foreground/background colors. Keep text fully opaque; alpha, overlays, or other backgrounds change these ratios and require a new check.

| Foreground | Background | Ratio | Use |
|---|---|---:|---|
| `#0F172A` | `#F6F7F5` | 16.61:1 | Main text on canvas |
| `#0F172A` | `#FFFFFF` | 17.85:1 | Main text on elevated cards |
| `#475569` | `#F6F7F5` | 7.05:1 | Secondary text on canvas |
| `#475569` | `#FFFFFF` | 7.58:1 | Secondary text on cards |
| `#FFFFFF` | `#0F766E` | 5.47:1 | Labels on primary teal actions |
| `#FFFFFF` | `#C93B2B` | 5.07:1 | Labels on urgent coral actions |
| `#FFFFFF` | `#1D4ED8` | 6.70:1 | Labels on cobalt actions |
| `#FFFFFF` | `#92400E` | 7.09:1 | Labels on marigold actions |
| `#0F766E` | `#CCFBF1` | 4.86:1 | Teal text on primary tint |
| `#1D4ED8` | `#DBEAFE` | 5.49:1 | Cobalt text on cobalt tint |
| `#92400E` | `#FEF3C7` | 6.37:1 | Marigold text on marigold tint |
| `#C93B2B` | `#F6F7F5` | 4.72:1 | Emergency text on canvas |
| `#F8FAFC` | `#090D0C` | 18.68:1 | Dark primary text on canvas |
| `#F8FAFC` | `#131A19` | 16.87:1 | Dark primary text on cards |
| `#CBD5E1` | `#090D0C` | 13.16:1 | Dark secondary text on canvas |
| `#CBD5E1` | `#131A19` | 11.89:1 | Dark secondary text on cards |
| `#34D399` | `#131A19` | 9.18:1 | Emerald action accent on cards |
| `#FCD34D` | `#131A19` | 12.24:1 | Marigold accent on cards |
| `#93C5FD` | `#131A19` | 9.79:1 | Cobalt accent on cards |
| `#FF897D` | `#131A19` | 7.67:1 | Emergency coral accent on cards |

In Light mode, do not put white text on marigold. In Dark mode, use the elevated-surface foreground on bright action fills. Verify focus indicators, icon/control boundaries, and rendered frosted surfaces against their actual backdrop; non-text contrast requirements apply separately. Disabled controls retain readable labels and native disabled semantics.

### Component roles

| Component role | Token mapping | Rule |
|---|---|---|
| Primary action | `action.primary` / theme-aware foreground | One primary action per view; native pressed/disabled/focus states |
| Emergency action | `status.veterinaryEmergency` / theme-aware foreground | Veterinary urgency only; label and icon remain explicit |
| Search and filters | `surface.elevated` + `border.default` | Quiet capsule with a 1px hairline, visible label, and clear focus |
| Elevated card | `surface.elevated` + `border.default` | Pure surface fill with 1px hairline; restrained elevation |
| Provider identity | Category tint + category icon | Real provider name and visible category text |
| Trust: verified | Teal trust treatment + verification icon | Show only with approved supporting evidence |
| Trust: community-listed | Neutral ink treatment + community icon | Never style as a verification seal |
| Urgent veterinary | `status.veterinaryEmergency` | Distinct from Animal Rescue & Welfare |
| Floating overlay | Frosted system material | Only bottom navigation, map preview, and bottom sheets |
| Reminder state | Marigold tint + explicit state text/icon | Due/completed meaning is never color-only |
| Duotone category mark | Category foreground + accessible pale category tint | Keep glyph, label, and state legible at normal-text contrast; color never stands alone |
| Sunlit header wash | Low-contrast tonal gradient/topographic wash | Decorative only; title and controls use verified foreground/surface pairings |
| Live Map beacon | `action.primary` circle with white map glyph | Visible label **Live Map**, 48pt/48dp+ target, accessible name/state; no pulsing animation |
| Pet portrait | Circular real optional photo or species-aware vector silhouette | Photo is optional; Dog, Cat, and Other each have a distinct silhouette when unphotographed |
| Cloud sync badge | Semantic status text/icon on verified surface pairing | Show synced/syncing/needs attention only from actual sync state |
| Bottom-sheet form | Frosted sheet boundary + legible opaque form surface | Labeled fields, 48pt/48dp+ controls, close/cancel path, focus remains visible |
| Floating tab dock | `surface.elevated` + `action.primary` active state | 60dp capsule, labeled tabs, and `insets.bottom + 140` scroll clearance |

## Typography

| Role | Family | Reference size / line height | Use |
|---|---|---|---|
| Discover title | Bricolage Grotesque | 34 / 40 | **Find care**; tight tracking between -0.02em and -0.03em |
| Other display headline | Bricolage Grotesque | 32–36 / 38–42 | Screen headline and selected editorial moments; tight tracking between -0.02em and -0.03em |
| UI and body | Manrope | 16 / 24 body; 14 / 21 supporting | Navigation, labels, provider details, forms, reading copy |
| Tabular metadata | IBM Plex Mono | 13 / 18 | Dates, prices, coordinates, weights, and other aligned values |

Use family-specific weights to establish hierarchy. Manrope is the default reading face. IBM Plex Mono is limited to short measured values, not paragraphs or labels. Sizes are reference values, not fixed caps: honor Dynamic Type/font scaling, wrap long text, and allow controls to grow.

## Spacing, shape, and interaction

- Use the 4-unit micro scale inside an 8-unit layout rhythm: `4, 8, 12, 16, 24, 32, 40, 48`.
- Use 20-unit compact-phone page gutters and 24-unit wide-phone/tablet gutters; constrain long reading measures on larger screens.
- Use 12–16-unit card radii, 24-unit bottom-sheet radii, and pills only for compact selectors, search, and status chips.
- Every touch target is at least **48pt on iOS and 48dp on Android**, with at least 8 units of separation between neighboring targets where possible. Preserve platform-specific system controls and safe areas.
- Pressed feedback is immediate and does not shift layout. Motion communicates state, can be interrupted, and respects Reduce Motion/Remove Animations.
- Keep one primary vertical scroll region per screen. Fixed navigation and action bars reserve matching scroll clearance.

## Screen floor plans

These floor plans define the shared V1 direction across Discover, Results & Map, Provider Profile, Pets, You, and the shared Saved destination. Emergency directories are separate public pathways reachable from Discover.

### Discover — Live Spatial Hub

1. Keep the **Find care, closer.** title and selected-area picker above the radar map. Fade the map into the canvas at its lower edge.
2. Float the unified search capsule across the map’s bottom edge with a 24-unit overlap. Use an opaque elevated surface and a theme-matched canvas scrim behind it.
3. Show four borderless category icon buttons in a horizontal dock: **Vet**, **Grooming**, **Pharmacy**, **Boarding**. Each has a 48-unit tinted icon container and a single-line label. Training is post-V1.
4. **Featured nearby** uses a horizontal rail of pure elevated cards with a hairline border, category badge, bold provider name, concise distance and city when supported, bookmark, and chevron. Never imply unknown distance, availability, or inventory. Never use placeholder or stock provider photos.
5. **Urgent care** uses two compact horizontal action rows: coral **Veterinary Emergency** and teal **Animal Rescue**. Keep the pathways distinct; do not add unsupported current/open/24-hour claims.
6. Do not render empty featured inventory or fake counts. The rest of Discover remains useful when no local spotlight is available.

### Results & Map

Compact header, unified **Search...** field, and a **List | Map** toggle. List is the default. Provider cards use elevated surfaces with a hairline boundary, inline-aligned location pin, full wrapping name, category, honest **Verified** or **Community-listed** badge, and locality fallback. Include only supported service, price, hours, availability, and review data.

Map mode is full-bleed MapTiler rendered with MapLibre. Use category-colored pins paired with distinct shape/icon, placed only at real sufficiently precise provider coordinates. A selected pin opens one frosted preview card with name, category, trust, location, and profile action. Keep it above MapLibre attribution and bottom safe-area/navigation insets; attribution and a visible List alternative must remain unobscured. Providers without coordinates remain in List and map coverage is disclosed.

### Provider Profile

Use a compact category-tinted header/identity surface when there is no real approved cover photo. Show provider name, category, trust status, and a location caption built only from known locality/address and coordinates; do not imply a precise address from approximate coordinates. A **Directory Details** card groups sparse community-listed information without filling unknown fields. Services and real current prices use aligned tabular values. A safe-area-aware bottom **Call** and **Directions** bar appears only for valid actions and hands off to external apps. Show external booking/contact links only when supplied.

### Pets — Collectible Pet Passports

Airy grouped **Pet Passport** cards use a clear name and metadata hierarchy, a restrained tonal header, and a circular pet photo portrait or species-aware vector fallback. Show species, breed, age, and weight; care notes; and **Next Care** reminders with explicit reminder/date and due/completed state. Keep photo optional and avoid game mechanics, scores, or health claims. Signed-out content explains account need and preserves the intended destination through sign-in.

### You — Consumer Profile Hub

Center the Consumer Profile Hub with an optional circular owner avatar and camera badge, or a clean user silhouette fallback; show a bold display name, home-area chip, and cloud sync status badge based only on actual state. Follow with clean grouped action rows. Editing profile details/photo and six-digit Email OTP cloud backup open dismissible bottom-sheet modals; do not expose raw `<TextInput>` form walls on the main screen. Fields inside sheets have visible labels and support paste/autofill where appropriate; Email OTP includes edit destination, resend/expiry and recovery feedback consistent with the configured service. Signed-out users retain public discovery access.

### Saved and emergency directories

Saved requires an account and reuses Results provider cards in an airy spaced list. A signed-out view explains the benefit and offers sign-in/create-account; an empty state offers a direct return to Discover. Do not add collections or vanity metrics.

**Veterinary Emergency** contains veterinary providers only. **Animal Rescue** / **Rescue & Welfare** contains rescue/welfare services only. Both are public, preserve the selected area, and show immediate valid contact/directions. Do not fabricate hotlines, coverage, opening status, affiliation, or response promises. Emergency coral is reserved for veterinary urgency; rescue remains visually distinct.

## Content integrity, accessibility, and implementation

- Nationwide area selection is not nationwide inventory. Show only maintained real providers and never imply coverage where none exists. All example provider/person/pet data in `docs/PRODUCT.md` are layout fixtures, not production records.
- Never invent provider photos, names, prices, hours, ratings, verification, distance, coordinates, availability, OTP policy, or care records. Omit unknown facts or label them clearly.
- Keep public discovery, profiles, and both emergency pathways usable without an account or precise location permission. Accounts gate Saved, Pets, reminders, and personal information.
- Normal-text color pairings meet at least **4.5:1**. See the verified light pairings above; any opacity or backdrop change requires rechecking.
- Provide accessible names and states for icon-only controls; hide decorative icons from assistive technology. Do not use color as the sole signal. Support screen readers, visible focus, text scaling, long Filipino names, and map list alternatives.
- Preserve iOS safe areas, tab/back/sheet conventions and edge-swipe back. Preserve Android navigation bar/rail by size, predictive Back, IME insets, and system controls. Support both platforms from the first implementation.
- Map these semantic tokens into the existing theme/components rather than scattering literal values.
