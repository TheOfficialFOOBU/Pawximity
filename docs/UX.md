# Pawximity UX Specification

## Purpose and use context

Pawximity helps Filipino dog and cat owners find local care, manage pets and owner information, and reach veterinary emergency or animal rescue/welfare help. The primary use is one-handed on iOS or Android, across Philippine cities and municipalities, sometimes outdoors or on a variable connection. Finding suitable care in under 30 seconds is a usability goal, not an inventory or service guarantee.

Area selection is nationwide; provider coverage depends on maintained real inventory. Users may browse without signing in or granting precise location. The visual and component source of truth is [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). All sample providers, people, pets, and reminders in [PRODUCT.md](PRODUCT.md) are layout fixtures only.

## Shared visual contract

Use the **Borderless Sunlit Spatial System**: warm alabaster canvas, crisp white surfaces with soft ambient elevation, deep obsidian-teal anchors, marigold warmth, cobalt information accents, and urgent coral for veterinary urgency only. Remove repetitive grey-bordered boxes. Elevation is `shadowOpacity: 0.06`, `shadowRadius: 16`; no default card outline or stacked border-plus-shadow. Restrict frosted translucent glass to the floating bottom navigation, map preview card, and bottom-sheet modals.

### Color tokens and verified text contrast

| Primitive | Value | Semantic role |
|---|---|---|
| Sunlit Alabaster | `#F7F6F2` | `surface.canvas` |
| Pure White | `#FFFFFF` | `surface.elevated` |
| Obsidian Teal | `#0D3B36` | `ink.primary`, `action.primary` |
| Deep Secondary Ink | `#3E514C` | `ink.secondary` |
| Marigold | `#D9821B` | `accent.marigold` |
| Marigold Tint | `#FBEAD2` | `surface.marigold` |
| Cobalt | `#1D56B8` | `accent.cobalt` |
| Urgent Coral | `#C93B2B` | `status.veterinaryEmergency` |
| Deep Marigold Ink | `#201307` | `ink.onMarigold` |

Ratios use exact WCAG relative luminance pairs. Keep text opaque and recheck any altered tint, transparency, or backdrop.

| Foreground | Background | Ratio |
|---|---|---:|
| `#0D3B36` | `#F7F6F2` | 11.45:1 |
| `#0D3B36` | `#FFFFFF` | 12.38:1 |
| `#3E514C` | `#F7F6F2` | 7.81:1 |
| `#3E514C` | `#FFFFFF` | 8.45:1 |
| `#FFFFFF` | `#0D3B36` | 12.38:1 |
| `#FFFFFF` | `#C93B2B` | 5.07:1 |
| `#FFFFFF` | `#1D56B8` | 6.83:1 |
| `#201307` | `#D9821B` | 6.18:1 |
| `#201307` | `#FBEAD2` | 11.05:1 |
| `#0D3B36` | `#FBEAD2` | 10.50:1 |
| `#C93B2B` | `#F7F6F2` | 4.69:1 |

Never use white text on marigold. Category colors: Veterinary teal; Grooming marigold; Pet Pharmacy cobalt; Boarding & Daycare coral tint paired with its own label/icon. Category tint is not trust or urgency. Animal Rescue uses teal and a distinct label/icon. Trust labels are exactly **Verified** and **Community-listed**; neither is communicated by color alone.

### Typography and layout tokens

| Role | Family | Reference size / line height | Use |
|---|---|---|---|
| Display | Bricolage Grotesque | 32–36 / 38–42 | Headlines, tight tracking -0.02em to -0.03em |
| UI/body | Manrope | 16 / 24 body; 14 / 21 supporting | All interface and reading text |
| Tabular metadata | IBM Plex Mono | 13 / 18 | Dates, prices, weights, coordinates |

Use spacing `4, 8, 12, 16, 24, 32, 40, 48`; page gutters 20 on compact phones and 24 on wide phones/tablets; card radii 12–16 and sheets 24. These are reference values: text scales and wraps rather than clips.

### Shared interaction and accessibility rules

- Minimum target: **48pt iOS / 48dp Android**, with 8-unit spacing between independent targets where possible. Icon-only actions have accessible names and visible state; decorative icons are hidden from assistive technology.
- Use system navigation, safe areas, keyboard/IME insets, text scaling, back gestures, and focus behavior. Do not obscure content or focus with floating bars or sheets.
- Keep one primary vertical scroll. Fixed bars reserve scroll clearance. Preserve search, selected area, filters, list/map mode, and scroll position on return.
- Show immediate press feedback without moving layout. Motion is interruptible and respects OS reduced-motion settings.
- Keep normal text contrast at or above **4.5:1**. Verify composed glass and non-text icon/control contrast on actual surfaces. Color never carries meaning alone.
- Category duotone marks and the decorative sunlit header wash must preserve accessible icon/text contrast; effects never sit behind text in a way that weakens a verified pairing.
- Long provider and place names wrap fully, including at 320pt compact width. Reflow controls and content for larger text, landscape, and tablets.
- Loading, empty, offline, and error states preserve entered context; errors offer retry or correction. Never fabricate inventory or present stale data as live.

## Screen floor plans

The following floor plans match [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) and define the same V1 hierarchy and content rules.

### Discover — Live Spatial Hub

1. Header uses a subtle sunlit topographic/gradient wash. Group the 34px Bricolage Grotesque **Find care** title and nationwide **All Philippines**/selected-area picker pill on the left; place a circular dark-teal **Live Map** beacon button on the right with accessible name/state. Keep the wash decorative and the beacon static.
2. Borderless elevated search pill labeled **Search**, hint **Search vets, grooming, and more**.
3. Horizontal four-category circular duotone icon dock: **Veterinary**, **Grooming**, **Pet Pharmacy**, **Boarding & Daycare**. Pair every mark with a visible label and accessible contrast; targets are at least 48pt/48dp. Training remains post-V1.
4. Live **Featured nearby** horizontal provider spotlight carousel with real published providers for the selected area only, category-tinted top band and duotone category icon badge, real provider name and location, and quick bookmark. No fake stock photos or auto-rotation.
5. Asymmetric 60/40 **Urgent care** bento row: coral **24/7 Vet Emergency** and deep lagoon-teal **Animal Rescue**. Use **Veterinary Emergency** when 24/7 status is not supported by fresh evidence; keep descriptions and destinations distinct.
6. Hide empty featured sections and fake counts. Discover remains useful without local spotlight inventory.

### Results & Map

Compact header, unified **Search...** field, **List | Map** toggle (List default). Borderless elevated white provider cards show full wrapping name, inline-aligned location pin, category, honest **Verified**/**Community-listed** badge, locality fallback, and only supported service/price/hours/availability/review facts.

Map is full-bleed MapTiler via MapLibre. Use category-colored pins paired with distinct shape/icon at real, sufficiently precise provider coordinates only. A selected pin opens one frosted preview card with provider name, category, trust, location, and profile action. Keep the card clear of MapLibre attribution and bottom safe-area/navigation insets; keep attribution and a visible List alternative unobscured. List includes providers without coordinates and the map discloses partial coverage.

### Provider Profile

Use a compact category-tinted header/identity surface when there is no real approved cover photo. Show name, category, trust, and a location caption from known locality/address/coordinates without implying false precision. Group sparse community-listed information in **Directory Details** and omit unknown fields. Services and real current prices use aligned tabular values. A safe-area-aware bottom **Call** and **Directions** bar shows only valid external actions; supplied booking/contact links are clearly external.

### Pets — Collectible Pet Passports

Collectible **Pet Passport** cards use a warm marigold/category top header band and circular pet photo portrait, or a clean paw silhouette fallback when unnamed/unphotographed. Show available name, species/breed/age/weight pills, care notes, and an interactive **Next Care** reminder chip with explicit date and due/completed state. The collectible passport is visual framing only; it adds no scores, game mechanics, or unsupported health claims. Photos are optional. Signed-out content explains the account requirement and preserves the intended destination through sign-in.

### You — Consumer Profile Hub

Center the Consumer Profile Hub with an optional circular owner avatar and camera badge, or a clean user silhouette fallback. Show bold display name, home-area chip, and a cloud sync status badge based on actual state only. Follow with clean grouped action rows. Editing profile details/photo and six-digit Email OTP cloud backup open dismissible bottom-sheet modals; do not expose raw `<TextInput>` form walls on the main screen. Label fields, support paste/autofill where appropriate, and provide edit-destination, resend/expiry, and recovery states consistent with the configured service. Signed-out users can still browse publicly.

### Saved and emergency directories

Saved requires an account, reuses Results cards, and has a direct Discover action when empty. Signed-out content explains saving and offers sign-in/create-account. Do not add collections or vanity metrics.

**Veterinary Emergency** lists veterinary providers only. **Animal Rescue** / **Rescue & Welfare** lists rescue/welfare services only. Both paths are public, preserve selected area, and show valid contact/directions actions. Never invent hotline, affiliation, coverage, hours, response time, or availability. Coral marks veterinary urgency; rescue remains visually distinct.

## Content integrity and product boundaries

- Nationwide area selection is not a promise of nationwide provider coverage. The selector uses maintained Philippine areas; result sets contain only maintained, real inventory.
- Provider names, locations, prices, photos, coordinates, trust, reviews, hours, availability, and emergency contacts must be real and supported. Omit unknown facts or identify them as unknown. Fixtures in `docs/PRODUCT.md` are not production records.
- Discovery, provider profiles, and emergency help are public. Accounts are required for Saved, Pets, reminders, owner profile, and personal information. Request precise location only after an explicit location action; manual area choice never implies GPS or exact distance.
- V1 includes four categories only: Veterinary, Grooming, Pet Pharmacy, Boarding & Daycare. Training, adoption, pet-friendly places, native booking/payments, and broad marketplace transactions remain out of scope.
- Email OTP copy and six-digit entry describe the requested UX; delivery, rate limits, account lifecycle, verification policy, data retention, and cloud backup implementation remain subject to product/security decisions.

## Acceptance criteria

- Docs use the exact same visual tokens, contrast pairings, design rules, and floor plans as [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).
- Discover includes the sunlit header wash, 34px title, nationwide area picker, Live Map beacon, search, four-category duotone dock, real Featured nearby carousel, and separate 60/40 urgent-care bento paths.
- Results share query/filter/result scope between list and map; provider names, trust, and locality remain clear; map attribution, safe areas, and list alternative stay available.
- Provider Profile omits unsupported facts and exposes only valid external Call/Directions actions.
- Pets and You use the specified Pet Passport/Profile Hub compositions, optional-photo fallbacks, Next Care chip, cloud sync badge, and profile/photo plus Email OTP bottom-sheet flows.
- All targets meet 48pt/48dp minimum; contrast pairs meet 4.5:1; both iOS and Android safe areas, navigation, and text scaling are supported.
- This pass changes documentation only; it does not authorize app screens, mocks, production data, or backend behavior.
