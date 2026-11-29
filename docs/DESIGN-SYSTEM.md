# Pawximity Design System

## Product and visual thesis

Pawximity helps Filipino furparents move from a place they know to care they can contact. The interface is an **Operate** surface: it should feel alive and locally grounded while making names, locations, trust evidence, and urgent actions easy to scan. The first scene is a one-handed phone outdoors or at home, often on a variable connection; the page must stay calm enough for urgent decisions and colorful enough to feel welcoming every day.

### The visual world: Tidepool Atlas

Replace the former oat, honey, and espresso field-guide identity with **Tidepool Atlas**: saturated lagoon ink, clear-water surfaces, leaf green, mineral cobalt, and fired-clay accents. Its visual grammar comes from the contrast of deep tropical water against bright limestone and living green, translated into crisp mobile wayfinding rather than literal beach illustration. Let broad fields of pale aqua and dark lagoon carry the identity; use color to orient categories and actions, not as confetti. The hero may use a bold lagoon field with a sharply cropped, real Pawximity-owned graphic or a clean geometric composition. Provider imagery always depicts the actual provider.

Keep cards flat and fast to scan, with clear type, considered spacing, and a single hairline when a boundary is needed. Reserve translucent material for the floating tab bar, map preview, and modal sheets. This direction is specific to Pawximity and does not borrow a competitor's interface or logo.

### Guardrails

- No generic purple/blue SaaS gradients, glows, decorative shadow stacks, or blur outside the three approved floating contexts.
- No warm oat/honey/espresso palette, four-row headers, dashboard vanity metrics, card-within-card nesting, or stacked vertical pill clutter.
- No emoji as structural icons. Use one coherent vector icon family and purpose-drawn category marks.
- No stock or AI-generated imagery presented as a provider. Use a provider-approved image or a category icon on a designed field.
- Do not communicate verification, emergency status, category, selection, or reminders through color alone.
- Use color as a few legible, broad fields and functional accents; avoid spraying every accent across every screen.

## Token architecture

Keep tokens in three layers: **primitive** values, **semantic** purpose aliases, then **component** roles. Screen and component specifications use semantic or component names; raw hex values belong in this source of truth only. The values below define the light appearance. A dark appearance is a separate future mapping and must be contrast-checked on its own before implementation.

### Primitive and semantic color tokens

| Primitive | Hex | Semantic token | Purpose |
|---|---|---|---|
| Lagoon 950 | `#173B36` | `text.primary` | Primary copy, dark ink, focus core |
| Lagoon 800 | `#174C43` | `action.primary` | Main action and selected navigation |
| Lagoon 700 | `#006B5E` | `accent.lagoon` | Brand accent, icon, selection field |
| Lagoon 100 | `#DDF2EC` | `surface.lagoon` | Hero support, selected/quiet surface |
| Mist 50 | `#F3F8F6` | `surface.canvas` | App canvas |
| White | `#FFFFFF` | `surface.card` | Provider rows, readable panels, controls |
| Slate Green 700 | `#3E5A54` | `text.secondary` | Secondary copy on light surfaces |
| Leaf 800 | `#245D43` | `accent.leaf` | Botanical category and supporting emphasis |
| Cobalt 800 | `#234FA3` | `accent.cobalt` | Coastal/navigation accent and supporting emphasis |
| Cobalt 100 | `#E8F0FF` | `surface.cobalt` | Cobalt-tinted information surface |
| Clay 800 | `#9D3E2D` | `accent.clay` | Editorial/category accent |
| Clay 100 | `#FCEDE8` | `surface.clay` | Clay-tinted supporting surface |
| Emergency 800 | `#A12B22` | `status.emergency` | Veterinary emergency action and emphasis |
| Emergency 50 | `#FFF0ED` | `surface.emergency` | Emergency information background |
| Clay Ink 900 | `#7A3528` | `text.clay` | Text on clay-tinted surface |
| Lagoon Ink 900 | `#183B74` | `text.cobalt` | Text on cobalt-tinted surface |
| Border | `#C5D5D0` | `border.default` | Card/control boundaries; verify adjacent non-text contrast |
| White | `#FFFFFF` | `focus.outer` | Contrasting outer ring around lagoon focus core |

### Verified normal-text pairings (WCAG AA)

Ratios below use WCAG relative luminance, calculated from the exact hex foreground and background values and rounded to two decimals. Every listed pairing exceeds 4.5:1 for normal text. Use these pairings exactly; a different tint, opacity, or backdrop changes the result and requires a new check.

| Text / foreground | Surface / background | Ratio | Intended use |
|---|---|---:|---|
| `#173B36` | `#F3F8F6` | 11.41:1 | Primary copy on canvas |
| `#173B36` | `#FFFFFF` | 12.24:1 | Primary copy on cards |
| `#3E5A54` | `#F3F8F6` | 7.00:1 | Secondary copy on canvas |
| `#3E5A54` | `#FFFFFF` | 7.51:1 | Secondary copy on cards |
| `#FFFFFF` | `#174C43` | 9.76:1 | Main action label on lagoon action |
| `#FFFFFF` | `#006B5E` | 6.43:1 | Label on bright lagoon accent when used as a filled control |
| `#FFFFFF` | `#245D43` | 7.72:1 | Label on leaf action |
| `#FFFFFF` | `#234FA3` | 7.72:1 | Label on cobalt action |
| `#FFFFFF` | `#9D3E2D` | 6.64:1 | Label on clay action |
| `#FFFFFF` | `#A12B22` | 7.28:1 | Label on emergency action |
| `#173B36` | `#DDF2EC` | 10.49:1 | Text on lagoon-tinted surface |
| `#183B74` | `#E8F0FF` | 9.57:1 | Text on cobalt-tinted surface |
| `#7A3528` | `#FCEDE8` | 7.78:1 | Text on clay-tinted surface |
| `#A12B22` | `#FFF0ED` | 6.57:1 | Emergency copy on emergency surface |

Accent colors are not automatically text colors: use the verified dark pair above on tinted surfaces. `border.default`, icons, and focus indicators are non-text elements and need their applicable contrast checks against each adjacent surface. Disabled controls retain readable labels, a visible disabled treatment, and native disabled semantics; do not rely on opacity alone.

### Component tokens

| Component token | Mapping | Use |
|---|---|---|
| `button.primary.background` | `action.primary` | Main in-app task action |
| `button.primary.foreground` | White | Label on primary action |
| `button.emergency.background` | `status.emergency` | Explicit veterinary emergency action only |
| `button.emergency.foreground` | White | Label on emergency action |
| `provider.card.background` | `surface.card` | Opaque, crisp scan surface |
| `provider.card.border` | `border.default` | One clear boundary; no stacked shadow |
| `provider.category.veterinary` | `accent.lagoon` | Paired with visible category text/icon |
| `provider.category.grooming` | `accent.leaf` | Paired with visible category text/icon |
| `provider.category.pharmacy` | `accent.cobalt` | Paired with visible category text/icon |
| `provider.category.boarding` | `accent.clay` | Paired with visible category text/icon |
| `trust.verified` | `action.primary` | Icon plus “Verified” text; evidence-backed only |
| `trust.community` | `text.secondary` | Neutral outline/icon plus “Community-listed” text |
| `reminder.due` | `surface.clay` + `text.clay` | Due status with date and accessible state |
| `overlay.floating` | White with restrained translucency | Floating nav, map preview, modal material only |

The four category accents are navigational cues, not a trust ranking. Keep trust states visually distinct by label and icon as well as tone. `Veterinary Emergency` and `Rescue & Welfare` use distinct labels and icons; the emergency red is reserved for veterinary urgency and must not imply that rescue is a medical emergency.

## Typography

Use three coordinated families, loaded from Expo Google Fonts packages:

| Role | Family | Package | Use |
|---|---|---|---|
| Expressive display | Bricolage Grotesque | `@expo-google-fonts/bricolage-grotesque` | Discover hero and occasional page title; confident, lively forms |
| Interface and body | Manrope | `@expo-google-fonts/manrope` | Navigation, provider names, labels, controls, forms, body copy |
| Tabular data | IBM Plex Mono | `@expo-google-fonts/ibm-plex-mono` | Distances, dates, weights, dosages, prices, and coordinates |

Manrope is the default reading face. Bricolage Grotesque is an expressive accent, not a list face. IBM Plex Mono appears only where numeric alignment supports comparison; never use it for paragraphs or long labels. Preserve system font scaling and platform accessibility sizes.

| Role | Reference size / line height | Weight / family |
|---|---|---|
| Hero display | 34 / 40 | Bricolage Grotesque 700 |
| Page title | 27 / 34 | Bricolage Grotesque 700 |
| Section title | 20 / 26 | Manrope 700 |
| Provider name | 17 / 24 | Manrope 700 |
| Body | 16 / 24 | Manrope 400 |
| Supporting body | 14 / 21 | Manrope 400 or 500 |
| Control label | 15 / 20 | Manrope 600 or 700 |
| Caption | 12 / 16 | Manrope 500 |
| Tabular value | 13 / 18 | IBM Plex Mono 500, tabular numerals |

These are starting values, not fixed limits. Long names and larger text settings wrap and grow vertically; they never shrink to preserve a one-line layout.

## Spacing, shape, and touch

- Use a 4-unit micro scale inside an 8-unit layout rhythm: `4, 8, 12, 16, 24, 32, 40, 48`.
- Page gutters: 20 units on compact phones, 24 on wider phones and tablets; grow content measure rather than stretching lines across large screens.
- Use restrained radii: 8 for compact controls, 12 for list surfaces, 18 for a signature feature surface, and 24 for sheets. Reserve pills for compact selectors and status chips; do not pill every label.
- Keep provider rows crisp and opaque. Use a single hairline or a single soft elevation treatment, never both as a default.
- Minimum interactive target is **48pt on iOS and 48dp on Android**; provide at least 8 units between independent controls where space allows.
- Account for status bars, notches, Dynamic Island, gesture bars, keyboard/IME, and platform-specific system navigation. Fixed elements never cover content or focus.

## Imagery and iconography

- Provider images must be actual provider-submitted or approved photographs. If none exists, show the category mark on a tokenized color field; never use stock or generated stand-ins.
- Owner and pet photographs are optional. Use a readable initials or species fallback and descriptive accessibility labels where an image carries meaning. Photo upload is never required to create or manage a profile.
- Use one consistent vector icon family for common controls, with custom simple marks for the four service categories. Keep stroke and sizing consistent; a visible label accompanies meaningful category and navigation icons.
- Reserve image dimensions before loading and use stable crops. Do not imply that an illustrative category mark is a photograph.

## Translucent floating materials

Frosted material is reserved for exactly these floating surfaces:

1. **Floating bottom navigation:** translucent white/lagoon material, 1px hairline border, four labeled destinations, legible active state, and safe-area lift.
2. **Map preview card:** translucent surface with a 1px hairline, restrained blur, fully legible content, and a position above MapLibre attribution and bottom safe-area/navigation insets.
3. **Modal sheets:** platform-appropriate translucent sheet boundary; the actual text and controls sit on a sufficiently opaque reading surface.

No glass on provider cards, the profile body, pet records, search, or the Discover hero. If blur is unsupported, degrades performance, or reduces contrast, fall back to an opaque `surface.card`. Text contrast on translucent compositions must be measured over the rendered backdrop.

## Motion and feedback

Use native-feeling, brief press and selection feedback that never changes layout bounds. Animate only to explain a state or transition. Emergency actions remain immediately tappable; no animation gates contact. Respect iOS Reduce Motion and Android Remove Animations. No autoplay, parallax, animated map pins, or decorative entrance choreography.

## Implementation handoff

This is a documentation foundation, not authorization to implement screens or change app code. Once implementation is approved, map semantic tokens into the existing theme and components instead of scattering literal values. Support Android and iOS from the first implementation, use platform-native navigation/back behavior, and verify composed glass, focus indicators, and both color appearances against real content before release.
