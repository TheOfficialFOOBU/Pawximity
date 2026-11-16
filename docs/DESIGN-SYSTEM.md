# Pawximity Design System

## Visual direction

Minimal, warm, premium, playful but not childish, modern consumer marketplace, trustworthy, and photography-led where appropriate. Use illustrations for categories and empty states.

Avoid excessive gradients, excessive glassmorphism, giant rounded cards, dashboard-like UI, excessive animation, chatbot/AI-looking UI, generic template aesthetics, and unnecessary floating elements.

## Photography art direction

- Real provider photography is preferred. Provider images must represent the actual provider/business.
- Do not fabricate provider imagery, and do not substitute generic stock imagery in a way that implies it depicts the provider.
- Establish consistent crop and aspect-ratio behavior during implementation, and apply it consistently across result rows, map previews, profiles, and galleries.
- Use illustration fallbacks primarily for categories and empty states; do not use illustration or stock imagery as a stand-in for a specific provider's missing photo.
- Keep image treatment calm and editorial; avoid collages, heavy filters, and decorative overlays that obscure the provider.

## Approved color tokens

| Token | Value |
|---|---|
| Primary Paw Green | `#2F6B57` |
| Primary Soft | `#E7F1EC` |
| Warm Background | `#FAF9F6` |
| Surface | `#FFFFFF` |
| Primary Text | `#1C2420` |
| Secondary Text | `#68736E` |
| Tertiary | `#929B97` |
| Disabled | `#B8BFBC` |
| Border | `#E4E8E5` |
| Success | `#3E8065` |
| Warning | `#B77928` |
| Error | `#C94A4A` |
| Emergency | `#D95C55` |

Use these as semantic tokens, not scattered literals. Primary green is the main action/selection accent; emergency coral is reserved for emergency context. Check actual contrast and state differentiation before implementation; token approval does not waive accessibility checks. Do not add colors or gradients without product/design approval.

## Typography

Typeface: **Inter**.

| Style | Size / line height | Weight |
|---|---:|---|
| Display | 32 / 38 | Bold |
| H1 | 26 / 32 | Bold |
| H2 | 22 / 28 | Semibold |
| H3 | 18 / 24 | Semibold |
| Body | 16 / 24 | Regular |
| Body Small | 14 / 20 | Regular |
| Caption | 12 / 16 | Medium |

Use hierarchy and whitespace to distinguish content; preserve system text scaling and avoid truncation under Android font scaling and iOS Dynamic Type.

## Spacing and touch

- Use an 8pt spacing system with 4px micro spacing.
- Minimum touch target is 44×44; use platform-specific 44 pt iOS / 48 dp Android sizing where needed.
- Keep practical separation between adjacent controls and respect safe areas.
- Do not add arbitrary spacing outside the approved system without a documented need.

## Visual implementation rules

- Warm background (`#FAF9F6`) and white surfaces (`#FFFFFF`) form the visual foundation.
- Paw Green (`#2F6B57`) is used for meaningful primary actions and selections.
- Emergency coral (`#D95C55`) is reserved for emergency context.
- Do not use green on every surface; let the warm background and white surfaces carry the layout.
- Use one consistent icon family. Do not use emoji as structural UI icons.
- Use modest radii by default. Pills are reserved for compact controls, status, and filter elements; avoid giant rounded containers.
- Borders should be subtle; shadows should be rare and restrained.
- Avoid nested cards, decorative floating UI, gradients as a general surface treatment, and glassmorphism.
- Motion should be brief, native-feeling, and functional. No animation should delay or obscure emergency actions, and reduced-motion settings must be respected.
- Pet profiles should feel personal and useful, not like dashboards or social profiles.
- Provider cards should use a consistent visual hierarchy rather than giving every field equal emphasis.
- Use cards selectively for provider results and map previews; prefer plain section grouping elsewhere.
- Keep image treatment, icon family, border, and radius conventions consistent. Specific values for image proportions, corner radii, icon sizes, borders, and elevation are not yet approved.
- Favor native platform interaction feedback. No autoplay or decorative motion.
- Reuse shared components across Android and iOS; component patterns must preserve platform behavior and accessibility.

## Accessibility checks

- Body text contrast at least 4.5:1; large text and meaningful non-text controls meet applicable 3:1 criteria.
- Do not use color alone to communicate verification, availability, emergency, or error states.
- Interactive states (pressed, selected, disabled, expanded) remain visually distinct and accessible.
- No polished screens or component library is defined in this specification pass. Implement and validate tokens against real content and both platform themes before finalizing component treatments.
