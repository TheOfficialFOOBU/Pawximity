# Pawximity Product Specification

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Pet owners across the Philippines who need to discover pet-care providers and find pet-care support. Discovery supports nationwide area selection; provider availability depends on published inventory.

## Product Purpose

Pawximity is a mobile pet-care discovery and support product. It helps pet owners find providers and manage personalized pet-care needs. Browsing providers does not require an account; accounts are required for personalized features.

Product success measures are undecided.

## Positioning

Undecided.

## Operating Context

- Android-first development, with support for Android and iOS from the start.
- Public provider browsing is available without signing in.
- The core discovery flow is Discover → Search or Category → Results → List or Map → Provider Profile → Call, external booking, or Directions.
- Area selection begins with manual selection; precise location is not required for browsing.

## Capabilities and Constraints

### V1 priorities

1. **Discover:** provider discovery and search; categories; list and map results; provider profiles; services and pricing; reviews; verified status; availability / Open Now; contact and external booking.
2. **Care / My Pets:** pet profiles, health information, vaccination tracking, reminders, and care history.
3. **Protect:** veterinary emergency and animal rescue/welfare pathways, 24/7 filtering, and an emergency directory.

Veterinary emergencies and animal rescue/welfare are separate needs and must remain distinct pathways.

Browsing is public. Accounts are required for personalized features such as saving providers, managing pets, reminders, reviews, and personal information. Authentication method and account lifecycle remain open.

Booking is external-first. Use an external booking link when available; otherwise offer available Call, Contact, Website, or Directions actions. Native booking, payments, and marketplace transactions are future scope.

Adoption and pet-friendly places are out of V1. AI assistant, community, and advanced personalization are also future scope.

Do not represent unverified provider data or fabricated reviews as production facts. Verified status and Open Now / availability must use real data and explicit definitions.

### Open product decisions

- Exact definition, evidence, and operational process for “verified provider.”
- Provider data sourcing, update responsibility, and freshness guarantees, including hours and availability.
- Service/category taxonomy and provider coverage across the Philippines.
- Review eligibility, moderation, and display rules.
- Meaning and data source for 24/7 filtering.
- Emergency directory coverage, sourcing, maintenance, and escalation expectations for both pathways.
- Account provider, required fields, privacy/retention, and deletion behavior.
- Whether health information is user-entered only and its handling/retention boundaries.
- Localization, language, currency, and accessibility acceptance details.
- Product success measures.
- Product positioning.

## Brand Commitments

- Product name: Pawximity.
- Tagline: “Everything your pet needs, closer.”

## Evidence on Hand

- No production provider records are available to present as real inventory yet. The provider catalog starts empty; do not create fake providers or reviews.
- Provider data is owned by Pawximity and must be published through the approved data process.

## Product Principles

- Let people browse providers without requiring an account.
- Ground trust signals and availability claims in real, current evidence.
- Keep veterinary emergencies and animal rescue/welfare easy to distinguish.
- Use external contact and booking actions for V1 provider connections.
- Gate personal pet-care information behind the account features that need it.

## Accessibility & Inclusion

- Support Android and iOS platform behavior and assistive technologies.
- Use at least 48dp touch targets on Android and maintain readable text contrast.
- Detailed accessibility acceptance criteria remain open.
