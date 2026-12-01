# Pawximity Design System

## Product and visual thesis

Pawximity helps Filipino pet owners find nearby care and reach urgent help. The interface is an **Operate** experience: location, provider identity, trust evidence, and the next useful action stay clear at a glance. The design works one-handed on iOS and Android, in Philippine cities and municipalities, indoors and outdoors, and across variable connections.

### Visual direction: Borderless Sunlit Spatial System

Use a warm sunlit alabaster canvas, crisp white elevated content, and confident obsidian-teal anchors. Create hierarchy through whitespace, type, tonal surfaces, and restrained ambient elevation rather than repeating grey bordered boxes. Use marigold for warmth, cobalt for informational/navigation accents, and coral only for veterinary urgency. Keep the composition editorial, tactile, and calm. This replaces the former bordered field-guide/wireframe treatment.

Cards use a white surface with a soft ambient shadow (`shadowOpacity: 0.06`, `shadowRadius: 16`) and no default outline. Use tonal fills and spacing to group content; a separator is reserved for a meaningful distinction that cannot be shown through spacing or surface tone. Do not stack border and shadow. Frosted translucent material is limited to the floating bottom navigation, map preview card, and bottom-sheet modal surfaces. Use an opaque fallback whenever blur compromises legibility or performance.

No stock or generated imagery may imply a real provider, pet, or person. Provider imagery is real and approved or absent. Category marks and silhouette fallbacks are clean vector forms, never emoji. Color does not carry meaning alone.

## Tokens

Three token layers remain the contract: **primitive** values, **semantic** aliases, then **component** roles. Hex values below are primitives; screen specifications use semantic and component names. These are the approved Light and Dark palettes. Appearance defaults to System and can be set to Light or Dark in You settings.

### Color primitives and semantic roles

| Primitive | Value | Semantic role | Use |
|---|---|---|---|
| Sunlit Alabaster | `#F7F6F2` | `surface.canvas` | Main screen background |
| Pure White | `#FFFFFF` | `surface.elevated` | Cards, inputs, readable panels |
| Obsidian Teal | `#0D3B36` | `ink.primary`, `action.primary` | Primary text, anchor surfaces, primary actions |
| Deep Secondary Ink | `#3E514C` | `ink.secondary` | Supporting text on light surfaces |
| Marigold | `#D9821B` | `accent.marigold` | Warm emphasis, category tint, selected decorative accent |
| Marigold Tint | `#FBEAD2` | `surface.marigold` | Warm supporting surface |
| Cobalt | `#1D56B8` | `accent.cobalt` | Informational/navigation accent |
| Urgent Coral | `#C93B2B` | `status.veterinaryEmergency` | Veterinary emergency only |
| Deep Marigold Ink | `#201307` | `ink.onMarigold` | Text/icons on Marigold |

### Dark appearance primitives and semantic roles

| Primitive | Value | Semantic role | Use |
|---|---|---|---|
| Deep Obsidian Lagoon | `#0B1715` | `surface.canvas` | Main screen background |
| Elevated Slate Teal | `#132421` | `surface.elevated` | Cards, inputs, readable panels |
| Crisp Off-white | `#F3F6F5` | `ink.primary` | Primary text |
| Muted Sage-grey | `#A5B5B2` | `ink.secondary` | Supporting text |
| Aqua Emerald | `#66D8C6` | `action.primary`, `accent.teal` | Primary action and selected state |
| Marigold | `#F2B85B` | `accent.marigold` | Warm emphasis |
| Cobalt | `#8AB4FF` | `accent.cobalt` | Informational/navigation accent |
| Urgent Coral | `#FF897D` | `status.veterinaryEmergency` | Veterinary emergency only |
| Primary tonal surface | `#1D3833` | `surface.primary` | Teal category and selected controls |
| Marigold tonal surface | `#3A2D1B` | `surface.marigold` | Warm supporting surface |
| Cobalt tonal surface | `#1B2D45` | `surface.cobalt` | Informational supporting surface |
| Emergency tonal surface | `#3B2421` | `surface.emergency` | Urgent veterinary supporting surface |

Dark mode preserves the same semantic roles and category assignments. Use dark foregrounds (`surface.elevated`) on bright action fills; do not put off-white labels on bright aqua, marigold, cobalt, or coral accents.

Category color assignments are stable: Veterinary `action.primary`; Grooming `accent.marigold`; Pet Pharmacy `accent.cobalt`; Boarding & Daycare `status.veterinaryEmergency` used as a category tint only when paired with its category label and icon. Category tint is not an urgency indicator. Animal Rescue uses `action.primary` and remains distinct in wording and icon from veterinary emergency.

### Verified normal-text pairings (WCAG AA)

Ratios use WCAG relative luminance for the exact foreground/background colors. Keep text fully opaque; alpha, overlays, or other backgrounds change these ratios and require a new check.

| Foreground | Background | Ratio | Use |
|---|---|---:|---|
| `#0D3B36` | `#F7F6F2` | 11.45:1 | Main text on canvas |
| `#0D3B36` | `#FFFFFF` | 12.38:1 | Main text on elevated cards |
| `#3E514C` | `#F7F6F2` | 7.81:1 | Secondary text on canvas |
| `#3E514C` | `#FFFFFF` | 8.45:1 | Secondary text on cards |
| `#FFFFFF` | `#0D3B36` | 12.38:1 | Labels on primary teal actions/anchors |
| `#FFFFFF` | `#C93B2B` | 5.07:1 | Labels on urgent coral actions |
| `#FFFFFF` | `#1D56B8` | 6.83:1 | Labels on cobalt actions |
| `#201307` | `#D9821B` | 6.18:1 | Text/icons on marigold |
| `#201307` | `#FBEAD2` | 11.05:1 | Text on marigold tint |
| `#0D3B36` | `#FBEAD2` | 10.50:1 | Text on marigold tint when semantically primary |
| `#C93B2B` | `#F7F6F2` | 4.69:1 | Emergency text on canvas |
| `#F3F6F5` | `#0B1715` | 16.83:1 | Dark primary text on canvas |
| `#F3F6F5` | `#132421` | 14.83:1 | Dark primary text on cards |
| `#A5B5B2` | `#0B1715` | 8.58:1 | Dark secondary text on canvas |
| `#A5B5B2` | `#132421` | 7.57:1 | Dark secondary text on cards |
| `#66D8C6` | `#132421` | 9.37:1 | Aqua action accent on cards |
| `#F2B85B` | `#132421` | 9.05:1 | Marigold accent on cards |
| `#8AB4FF` | `#132421` | 7.72:1 | Cobalt accent on cards |
| `#FF897D` | `#132421` | 7.01:1 | Emergency coral accent on cards |

In Light mode, do not put white text on marigold. In Dark mode, use the elevated-surface foreground on bright action fills. Verify focus indicators, icon/control boundaries, and rendered frosted surfaces against their actual backdrop; non-text contrast requirements apply separately. Disabled controls retain readable labels and native disabled semantics.

### Component roles

| Component role | Token mapping | Rule |
|---|---|---|
| Primary action | `action.primary` / white foreground | One primary action per view; native pressed/disabled/focus states |
| Emergency action | `status.veterinaryEmergency` / white foreground | Veterinary urgency only; label and icon remain explicit |
| Search and filters | `surface.elevated` | Borderless pill/tonal control with visible label and clear focus |
| Elevated card | `surface.elevated` | Ambient elevation only: opacity 0.06, radius 16; no default border |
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

1. A subtle sunlit topographic/gradient wash grounds the header. Group the 34px Bricolage Grotesque **Find care** title and nationwide **All Philippines**/selected-area picker pill on the left; place a circular dark-teal **Live Map** beacon button on the right. The wash is decorative and never reduces text/control contrast. The map control has a visible accessible name and state; keep the beacon static.
2. Full-width, borderless elevated search pill labeled **Search** with hint **Search vets, grooming, and more**.
3. Horizontal four-category circular duotone icon dock: **Veterinary**, **Grooming**, **Pet Pharmacy**, **Boarding & Daycare**. Pair each category-tinted mark with a readable label and accessible contrast. Training is post-V1.
4. Live **Featured nearby** horizontal provider spotlight carousel. Show only real published providers for the selected area; use a category-tinted top band and duotone category icon badge, real provider name and location, and quick bookmark. Never use placeholder or stock provider photos. The user controls horizontal movement; do not auto-rotate.
5. Asymmetric 60/40 **Urgent care** bento row: coral **24/7 Vet Emergency** and deep lagoon-teal **Animal Rescue**. A 24/7 claim appears only when verified and fresh; otherwise use **Veterinary Emergency**. Explain the two pathways distinctly.
6. Do not render empty featured inventory or fake counts. The rest of Discover remains useful when no local spotlight is available.

### Results & Map

Compact header, unified **Search...** field, and a **List | Map** toggle. List is the default. Provider cards are borderless elevated white scan surfaces with inline-aligned location pin, full wrapping name, category, honest **Verified** or **Community-listed** badge, and locality fallback. Include only supported service, price, hours, availability, and review data.

Map mode is full-bleed MapTiler rendered with MapLibre. Use category-colored pins paired with distinct shape/icon, placed only at real sufficiently precise provider coordinates. A selected pin opens one frosted preview card with name, category, trust, location, and profile action. Keep it above MapLibre attribution and bottom safe-area/navigation insets; attribution and a visible List alternative must remain unobscured. Providers without coordinates remain in List and map coverage is disclosed.

### Provider Profile

Use a compact category-tinted header/identity surface when there is no real approved cover photo. Show provider name, category, trust status, and a location caption built only from known locality/address and coordinates; do not imply a precise address from approximate coordinates. A **Directory Details** card groups sparse community-listed information without filling unknown fields. Services and real current prices use aligned tabular values. A safe-area-aware bottom **Call** and **Directions** bar appears only for valid actions and hands off to external apps. Show external booking/contact links only when supplied.

### Pets — Collectible Pet Passports

Collectible **Pet Passport** cards use a warm marigold/category top header band and a circular pet photo portrait, or a clean paw silhouette fallback when unnamed/unphotographed. Show name when available; species, breed, age, and weight pills; care notes; and an interactive **Next Care** reminder chip with explicit reminder/date and due/completed state. Keep photo optional and the visual metaphor collectible without adding game mechanics, scores, or health claims. Signed-out content explains account need and preserves the intended destination through sign-in.

### You — Consumer Profile Hub

Center the Consumer Profile Hub with an optional circular owner avatar and camera badge, or a clean user silhouette fallback; show a bold display name, home-area chip, and cloud sync status badge based only on actual state. Follow with clean grouped action rows. Editing profile details/photo and six-digit Email OTP cloud backup open dismissible bottom-sheet modals; do not expose raw `<TextInput>` form walls on the main screen. Fields inside sheets have visible labels and support paste/autofill where appropriate; Email OTP includes edit destination, resend/expiry and recovery feedback consistent with the configured service. Signed-out users retain public discovery access.

### Saved and emergency directories

Saved requires an account and reuses Results provider cards. A signed-out view explains the benefit and offers sign-in/create-account; an empty state offers a direct return to Discover. Do not add collections or vanity metrics.

**Veterinary Emergency** contains veterinary providers only. **Animal Rescue** / **Rescue & Welfare** contains rescue/welfare services only. Both are public, preserve the selected area, and show immediate valid contact/directions. Do not fabricate hotlines, coverage, opening status, affiliation, or response promises. Emergency coral is reserved for veterinary urgency; rescue remains visually distinct.

## Content integrity, accessibility, and implementation

- Nationwide area selection is not nationwide inventory. Show only maintained real providers and never imply coverage where none exists. All example provider/person/pet data in `docs/PRODUCT.md` are layout fixtures, not production records.
- Never invent provider photos, names, prices, hours, ratings, verification, distance, coordinates, availability, OTP policy, or care records. Omit unknown facts or label them clearly.
- Keep public discovery, profiles, and both emergency pathways usable without an account or precise location permission. Accounts gate Saved, Pets, reminders, and personal information.
- Normal-text color pairings meet at least **4.5:1**. See the verified light pairings above; any opacity or backdrop change requires rechecking.
- Provide accessible names and states for icon-only controls; hide decorative icons from assistive technology. Do not use color as the sole signal. Support screen readers, visible focus, text scaling, long Filipino names, and map list alternatives.
- Preserve iOS safe areas, tab/back/sheet conventions and edge-swipe back. Preserve Android navigation bar/rail by size, predictive Back, IME insets, and system controls. Support both platforms from the first implementation.
- This is design documentation only. Implementation requires approved product decisions and must map these semantic tokens into existing theme/components rather than scattering literal values.
