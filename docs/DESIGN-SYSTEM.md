# Pawximity Design System

## Visual direction

Neighborhood Field Guide: warm, editorial, locally grounded, premium, and approachable, with a photography-led provider experience. Use illustrations for categories and empty states.

Avoid excessive gradients, excessive glassmorphism, giant rounded cards, dashboard-like UI, excessive animation, chatbot/AI-looking UI, generic template aesthetics, and unnecessary floating elements.

## Photography art direction

- Real provider photography is preferred. Provider images must represent the actual provider/business.
- Do not fabricate provider imagery, and do not substitute generic stock imagery in a way that implies it depicts the provider.
- Establish consistent crop and aspect-ratio behavior during implementation, and apply it consistently across result rows, map previews, profiles, and galleries.
- Use illustration fallbacks primarily for categories and empty states; do not use illustration or stock imagery as a stand-in for a specific provider's missing photo.
- Keep image treatment calm and editorial; avoid collages, heavy filters, and decorative overlays that obscure the provider.

## Sunlit Honey & Espresso palette

| Token | Value |
|---|---|
| Primary | `#A85513` |
| Primary Soft / Creamy Honey Tint | `#FBEAD2` |
| Background / Warm Oat Cream | `#FAF6F0` |
| Surface / Crisp Warm White | `#FFFFFF` |
| Primary Text / Espresso | `#241C18` |
| Secondary Text | `#6B5E57` |
| Tertiary | `#6F635C` |
| Disabled | `#81756E` |
| Border | `#EAE0D5` |
| Success | `#245546` |
| Warning | `#704600` |
| Error | `#9A342E` |
| Emergency | `#BD2E2E` |
| Emergency Soft | `#FDECEC` |
| Espresso | `#241C18` |
| Honey Accent | `#E8A23A` |

Use these as semantic tokens, not scattered literals. Rich warm amber is the main action/selection accent; emergency red is reserved for emergency context. Espresso anchors high-contrast editorial moments and the floating tab bar; honey accent is for small highlights. Check actual contrast and state differentiation before implementation; token approval does not waive accessibility checks. Do not add colors or gradients without product/design approval.

## Typography

Typeface pairing: **Fraunces** for display headings and **DM Sans** for interface and body text.

| Style | Size / line height | Weight |
|---|---:|---|
| Display | 32 / 38 | Fraunces Bold |
| H1 | 26 / 32 | Fraunces Bold |
| H2 | 22 / 28 | Fraunces SemiBold |
| H3 | 18 / 24 | DM Sans SemiBold |
| Body | 16 / 24 | DM Sans Regular |
| Body Small | 14 / 20 | DM Sans Regular |
| Caption | 12 / 16 | DM Sans Medium |

Use hierarchy and whitespace to distinguish content; preserve system text scaling and avoid truncation under Android font scaling and iOS Dynamic Type.

## Spacing and touch

- Use an 8pt spacing system with 4px micro spacing.
- Minimum touch target is 44×44; use platform-specific 44 pt iOS / 48 dp Android sizing where needed.
- Keep practical separation between adjacent controls and respect safe areas.
- Do not add arbitrary spacing outside the approved system without a documented need.

## Visual implementation rules

- Warm oat cream (`#FAF6F0`) and crisp warm white (`#FFFFFF`) form the visual foundation.
- Rich warm amber (`#A85513`) is used for meaningful primary actions and selections.
- Emergency red (`#BD2E2E`) is reserved for emergency context.
- Espresso (`#241C18`) may anchor editorial surfaces, the floating tab bar, and high-contrast display text.
- Let the warm background and cream surfaces carry the layout; reserve accent colors for meaningful actions and states.
- Use one consistent icon family. Do not use emoji as structural UI icons.
- Use 4, 8, 12, and 16dp radii, plus pill for compact controls, status, and filters. Use 16dp for service and emergency cards.
- Use warm, soft shadows for elevated interactive cards and search surfaces: `shadowColor: #29211F`, offset `{ width: 0, height: 4 }`, opacity `0.09`, blur radius `12`, Android elevation `2`. Keep flat sections at elevation 0.
- Cards use either a subtle border or the shared shadow treatment; avoid stacking a full-strength border under a wide shadow.
- Avoid nested cards, decorative floating UI, gradients as a general surface treatment, and glassmorphism.
- Motion should be brief, native-feeling, and functional. No animation should delay or obscure emergency actions, and reduced-motion settings must be respected.
- Pet profiles should feel personal and useful, not like dashboards or social profiles.
- Provider cards should use a consistent visual hierarchy rather than giving every field equal emphasis.
- Use elevated alabaster cards for provider results and unavailable/empty states; prefer plain section grouping elsewhere.
- Provider result card imagery uses a 16:9 aspect ratio; compact thumbnails use 1:1.
- Flat sections use elevation 0. Home service, emergency, provider, and empty-state cards use the shared soft shadow and 16dp radius without a full border.
- Keep image treatment, icon family, border, and radius conventions consistent.
- Favor native platform interaction feedback. No autoplay or decorative motion.
- Reuse shared components across Android and iOS; component patterns must preserve platform behavior and accessibility.

## Shape and icon tokens

Values below match `src/shared/theme/tokens.ts`.

### Radii

| Token | Value |
|---|---:|
| xs | 4 |
| sm | 8 |
| md | 12 |
| lg | 16 |
| pill | 999 |

### Elevation

| Token | iOS | Android |
|---|---|---|
| card | `#29211F`, offset 0×4, opacity 0.09, radius 12 | elevation 2 |

### Borders

| Token | Value |
|---|---|
| width | 1 |
| color | Border (`#EAE0D5`) |

### Icon sizes

| Token | Value |
|---|---:|
| sm | 16 |
| md | 20 |
| lg | 24 |

## Accessibility checks

- Body text contrast at least 4.5:1; large text and meaningful non-text controls meet applicable 3:1 criteria.
- Do not use color alone to communicate verification, availability, emergency, or error states.
- Interactive states (pressed, selected, disabled, expanded) remain visually distinct and accessible.
- No polished screens or component library is defined in this specification pass. Implement and validate tokens against real content and both platform themes before finalizing component treatments.
