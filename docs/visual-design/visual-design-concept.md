# Pawximity Visual Design Concept

**Status:** Approved visual direction for documentation and future implementation planning. This document describes no shipped UI.\
**Platform:** Android-first, with iOS supported from the first implementation.\
**Scope:** Discover, Results & Map, Provider Profile, Pets, You, Saved, Veterinary Emergency, and Animal Rescue / Rescue & Welfare.

## Visual direction

### Borderless Sunlit Spatial System

Pawximity’s mobile experience uses a warm sunlit alabaster canvas, crisp elevated white surfaces, deep obsidian-teal anchors, warm marigold, cobalt information accents, and urgent coral reserved for veterinary urgency. Hierarchy comes from whitespace, type, tonal surface changes, and restrained ambient elevation. Repetitive grey-bordered boxes are retired.

Use the three-layer token architecture and exact WCAG-checked palette in [DESIGN-SYSTEM.md](../DESIGN-SYSTEM.md). Its typography, spacing, elevation, accessibility, and component rules are the design contract. The complete screen-by-screen V1 layouts and interaction behavior are specified in [UX.md](../UX.md); they supersede earlier wireframe layouts and implementation notes in this proposal.

Frosted translucent material appears only on the floating bottom navigation, map preview card, and bottom-sheet modals. Use no generic stock/AI provider photography, emoji icons, arbitrary border stacks, fake inventory, vanity metrics, or unverified content. Real provider imagery is shown only when approved and available; otherwise use category iconography or the specified silhouette fallback.

## Shared principles

- **Local scope stays explicit:** nationwide area selection does not imply provider availability across the country. Show maintained inventory only.
- **Trust stays factual:** distinguish **Verified** from **Community-listed** and show only substantiated prices, hours, reviews, coordinates, contact details, and availability.
- **Urgent pathways stay distinct:** **Veterinary Emergency** and **Animal Rescue / Rescue & Welfare** have separate labels, visual treatment, and destinations. Neither requires sign-in or location permission.
- **Public discovery stays open:** accounts are for Saved, Pets, reminders, and owner information.
- **Accessibility is part of the composition:** meet 4.5:1 normal-text contrast, use at least 48pt/48dp targets, support text scaling, screen readers, safe areas, and native iOS/Android navigation.
- **Visual polish does not invent behavior:** the Pet Passport is a visual framing, not gamification; OTP backup remains subject to configured service and product/security policy.

## Component rules

- **Discover header:** subtle sunlit topographic/gradient wash; 34px Bricolage Grotesque **Find care** and nationwide Area Picker pill grouped left; circular dark-teal **Live Map** beacon button right. Wash is decorative; beacon stays static and has an accessible name/state.
- **Category dock:** four horizontal circular duotone icons—Veterinary, Grooming, Pet Pharmacy, Boarding & Daycare—with readable labels and accessible contrast. Training remains post-V1.
- **Featured nearby:** horizontal, user-controlled carousel; category-tinted top band, duotone category badge, real provider name/location, quick bookmark. Real local published inventory only; no stock photos, fake content, or auto-rotation.
- **Urgent care:** asymmetric 60/40 bento; coral **24/7 Vet Emergency** (only when verified and fresh) and deep lagoon-teal **Animal Rescue**. Keep the pathways distinct.
- **Pet Passport:** warm marigold/category header band, circular optional pet portrait or paw silhouette fallback, species/breed/age/weight pills, care notes, and interactive **Next Care** reminder chip with explicit state.
- **Consumer Profile Hub:** centered circular optional owner avatar with camera badge or user silhouette, bold name, actual cloud sync status badge, and grouped action rows. Profile/photo editing and six-digit Email OTP cloud backup open bottom-sheet modals; no raw form walls on the main screen.
- **Shared controls:** borderless elevated search capsule and cards; at least 48pt/48dp touch targets, 4.5:1 normal-text pairings, visible labels/states, and native safe-area behavior. Frosted material remains limited to floating navigation, map preview, and bottom sheets.

## Screen concepts

| Surface | Approved composition |
|---|---|
| Discover | Sunlit topographic/gradient wash; 34px **Find care** + nationwide area picker on the left, circular dark-teal **Live Map** beacon on the right; elevated search capsule; four-category circular duotone dock; real local **Featured nearby** spotlight carousel; asymmetric 60/40 **Urgent care** bento for **24/7 Vet Emergency** (only when verified/fresh) and **Animal Rescue**. |
| Results & Map | Compact search and **List | Map** control; borderless elevated provider cards with inline location and trust; full-bleed MapTiler/MapLibre with truthful category pins, visible attribution, accessible List alternative, and a floating preview above safe areas. |
| Provider Profile | Category-tinted identity when no approved cover photo exists; coordinate-aware location caption; **Directory Details** for sparse community listings; aligned supported service prices; safe-area-aware **Call**/**Directions** bar for valid external actions only. |
| Pets | Warm marigold/category header band on collectible **Pet Passport** cards; circular optional pet portrait or paw silhouette fallback; species/breed/age/weight pills, care notes, and interactive **Next Care** reminder chip. |
| You | Centered optional owner avatar and camera badge or user silhouette, bold display name, actual cloud sync status badge, grouped actions, and dismissible profile/photo edit plus six-digit Email OTP cloud-backup sheets. |
| Saved | Account-gated list reusing Results cards; useful signed-out and empty states without metrics or collections. |
| Emergency directories | Public veterinary-only emergency directory and separate animal rescue/welfare directory, both area-aware and limited to verified contact/status information. |

The exact category names, content hierarchy, states, motion, accessibility details, responsive behavior, and error/empty handling are defined in the linked [UX floor plans](../UX.md#screen-floor-plans). Do not copy earlier 2015 bordered-box layouts or stale token values from this historical concept file.

## Status and scope

This concept aligns documentation only. The approved content is documentation source; it does not authorize app screens, code, map-provider configuration, authentication behavior, or backend changes. Product fixtures remain illustrative, never production inventory. Open data, verification, OTP, storage, localization, and map-policy decisions remain governed by [PRODUCT.md](../PRODUCT.md).
