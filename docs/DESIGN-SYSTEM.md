# Pawximity Design System

## Design direction: Sunlit Neighborhood Field Guide

A vivid, tactile field guide to nearby care: sun-warmed paper, leafy ink, small marigold cues, and direct, human language. The world should feel locally grounded and quietly optimistic—energetic enough to invite daily use, calm enough for stressful care decisions. Use composition, type, and purposeful color rather than generic template patterns. This is a fresh Pawximity identity; do not imitate Aesop, Airbnb, or SaaS dashboards.

The app is an Operate surface: task clarity, truthful content, platform-native interaction, and legibility take precedence over decoration. Photography belongs to the actual provider or user. Provider cards without real provider photos use custom category iconography, never stock stand-ins.

### Visual guardrails

- No generic purple/blue AI gradients, neon glow, shadow clutter, or decorative blur.
- No multi-row bloated headers, stacked vertical pill piles, or fake dashboard vanity stats.
- No card-within-card composition. Use cards only where they improve scanning, especially provider results and map preview.
- No emoji as structural iconography. Use one consistent vector icon family and custom category illustrations/icons.
- Glass is allowed only on the floating bottom tab bar, map preview card, and modal sheets. Elsewhere use opaque tactile surfaces.
- Emergency color is reserved for emergency pathways and states; color never carries meaning alone.

## Token model

Tokens are organized as primitive values → semantic roles → component roles. Components consume semantic/component tokens rather than scattered raw values. Keep the palette coherent in light and dark appearances; the values below define the light foundation and the required pairings. Dark appearance mappings must be derived and separately contrast-checked before implementation; do not invert colors mechanically.

### Color primitives and semantic roles

| Token | Hex | Role |
|---|---|---|
| ink-forest | #263A2E | Primary text, deep editorial ink |
| leaf | #275D45 | Primary action, selected navigation, meaningful selection |
| paper | #FFF8E8 | Main page canvas |
| chalk | #FFFFFF | Opaque card/sheet surface |
| honey-wash | #FFF0D7 | Warm secondary surface |
| bark | #8B3E1E | Secondary emphasis on honey-wash |
| body-forest | #43584A | Secondary/body text on paper |
| muted-paper | #EEE4D2 | Muted/disabled surface only; pair with readable text |
| marigold | #E7B84B | Decorative highlight, small non-text accent; never small text on paper |
| marigold-ink | #6B3F12 | Text on pale marigold surface |
| emergency | #A8322A | Emergency action and emergency foreground |
| emergency-wash | #FFF1EC | Emergency surface |
| border-warm | #D9CCB8 | Hairline separators and card outlines |
| focus-ink | #263A2E | Focus indicator; add a contrasting outer separation where needed |

### Verified WCAG AA text pairings

Ratios use WCAG relative luminance and are rounded to two decimals. These are the approved normal-text pairings; use the exact foreground/background pairing shown.

| Foreground | Background | Ratio | Use |
|---|---|---:|---|
| #263A2E | #FFF8E8 | 11.49:1 | Primary text on canvas |
| #263A2E | #FFFFFF | 12.16:1 | Primary text on card |
| #43584A | #FFF8E8 | 7.26:1 | Secondary/body text on canvas |
| #43584A | #FFFFFF | 7.68:1 | Secondary/body text on card |
| #275D45 | #FFFFFF | 7.67:1 | Primary action label on chalk |
| #FFFFFF | #275D45 | 7.67:1 | Text on leaf primary action |
| #8B3E1E | #FFF0D7 | 6.66:1 | Secondary text on honey-wash |
| #A8322A | #FFF1EC | 6.04:1 | Emergency text on emergency-wash |
| #FFFFFF | #A8322A | 6.66:1 | Text on emergency action |
| #6B3F12 | #F5D98A | 6.47:1 | Text on pale marigold state surface |

Marigold is not approved as text on paper or white. Border and icon contrast are non-text concerns and must be checked against their adjacent surfaces; do not claim text contrast ratios for them. Disabled controls must remain understandable and expose disabled state semantically.

## Typography

Three coordinated families, all available as Expo Google Fonts packages:

| Role | Family | Expo package | Use |
|---|---|---|---|
| Display | Fraunces | @expo-google-fonts/fraunces | Discover hero headline and occasional screen title |
| Interface | DM Sans | @expo-google-fonts/dm-sans | Body, section titles, labels, controls, provider and form copy |
| Tabular metadata | IBM Plex Mono | @expo-google-fonts/ibm-plex-mono | Distances, dates, weights, dosages, and compact numeric metadata only |

DM Sans remains the default UI voice; Fraunces is a brief editorial accent, not a list font. IBM Plex Mono is reserved for values where aligned, stable numerals help comparison. Do not use mono for paragraphs or long labels.

| Role | Size / line height | Weight / family |
|---|---|---|
| Display | 32 / 38 | Fraunces 700 |
| Screen title | 26 / 32 | Fraunces 700 |
| Section title | 20 / 26 | DM Sans 700 |
| Provider/title | 17 / 23 | DM Sans 700 |
| Body | 16 / 24 | DM Sans 400 |
| Supporting body | 14 / 20 | DM Sans 400 or 500 |
| Control label | 15 / 20 | DM Sans 600 |
| Caption / metadata | 12 / 16 | DM Sans 500; IBM Plex Mono 12 / 16 for numeric values |

Sizes are design references, not fixed-pixel constraints. Respect iOS Dynamic Type and Android font scaling; wrap content and preserve action access at larger settings.

## Spacing, shape, touch, and elevation

- Base spacing: 4-unit micro steps and an 8-unit layout rhythm. Use 4, 8, 12, 16, 24, 32, 40, 48.
- Page gutter: 20 units compact phone; 24 units on wider phones/tablets. Content reflows without horizontal scrolling.
- Shape radii: 8 small controls, 12 compact surfaces, 18 primary cards, 24 hero/sheets, pill only for a single compact control/status.
- Hairlines: 1 unit, border-warm, only where they clarify edges.
- Elevation: flat content by default; one restrained soft elevation level for floating overlays only. Avoid stacked shadows and glows.
- Interactive target floor: 48pt/48dp minimum across platforms for this product, with practical separation. This exceeds the iOS 44pt baseline and meets Android 48dp guidance.
- Respect top and bottom safe-area insets, keyboard/IME insets, and system gesture regions. Scroll content must clear floating navigation and map attribution.

## Imagery and iconography

- Provider image: use only an actual provider-submitted/approved image. If absent, show the category's custom icon on a designed color field, never stock photography.
- Owner and pet images: optional. Show an initials/species fallback and provide accessible labels; do not gate profile/pet creation on photo upload.
- Use consistent custom category iconography for Veterinary, Grooming, Pet Pharmacy, and Boarding & Daycare. Icons are a supporting cue; pair with visible category names.
- Use one established vector icon family for common controls. Do not mix filled and outline styles at the same hierarchy level.
- Keep crops consistent and reserve layout space before image load.

## Glass treatment

Glass is limited to three named floating contexts:

1. Floating bottom tab bar: translucent warm surface, crisp 1-unit hairline, legible labels, safe-area-aware.
2. Map preview card: restrained blur/translucency, hairline, opaque-enough text backing; positioned above MapLibre attribution and bottom insets.
3. Modal sheets: platform-appropriate material/translucency and clear opaque content surfaces for reading.

No glass on provider list cards, profile sections, pet cards, or the Discover hero. If blur is unavailable or harms contrast/performance, use an opaque chalk fallback.

## Component roles

| Component | Surface and hierarchy |
|---|---|
| Primary action | Leaf fill, white label, clear pressed/disabled state |
| Emergency action | Emergency fill, white label, explicit “Veterinary Emergency” or “Rescue & Welfare” text and distinct icon |
| Search field | Chalk surface, warm border, visible search label/hint; full-width and easy to reach |
| Area Picker | Compact, clearly labeled pill; shows All Philippines or selected area without implying GPS |
| Provider card | Chalk, one border or soft elevation, category icon, readable name, inline category/trust states, location fallback |
| Trust state | Text + icon; “Verified” only with approved evidence; “Community-listed” never styled as verification |
| Reminder | Compact interactive status control with due date and state text; not color-only |
| Tab bar | Four labeled destinations: Discover, Pets, Saved, You; selected state has shape and color cue |

## Motion and feedback

Use brief, purposeful native feedback for presses, selection, loading, and sheet transitions. Motion never delays emergency contact. Respect Reduce Motion and Android Remove Animations. No autoplay, parallax, animated map markers, or decorative entrance choreography. The content remains understandable with motion disabled.

## Implementation handoff constraints

This document defines design intent, not a request to edit app code in this phase. Reuse existing components and tokens when implementation is authorized. Support Android and iOS with platform-native back, tabs, safe areas, text scaling, and controls. Contrast must be checked on composed translucent surfaces and dark appearance before shipping.
