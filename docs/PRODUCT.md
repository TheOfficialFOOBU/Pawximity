# Pawximity Product Specification

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Product purpose

Pawximity is a Philippines-first mobile pet-care discovery and support product. “Everything your pet needs, closer.” helps dog and cat furparents find local care, manage owner and pet information, and reach urgent veterinary or animal rescue/welfare help.

## Primary user and context

A Filipino pet owner anywhere in the Philippines—urban city, provincial hub, or municipality—using an iOS or Android phone one-handed. Their task is to find trusted local care in under 30 seconds, manage their owner profile and pets, or urgently find veterinary emergency care or animal rescue help. The 30-second goal is a usability target, not a service guarantee. Browsing works with a manually selected area and without precise location permission.

## V1 scope

### Discovery

Nationwide Philippine area selection, beginning with “All Philippines” and supporting available provinces, cities, and municipalities. Provider coverage depends on maintained inventory; the interface must never imply coverage where none exists.

Four active service categories:

1. Veterinary
2. Grooming
3. Pet Pharmacy
4. Boarding & Daycare

Training is on hold for post-V1 consideration. V1 includes search, category browsing, list/map results, provider profiles, services, prices, contact, external booking links, and trustworthy availability/review/verification details only when supported by real data. Calls, directions, websites, and bookings use external device/app actions. Native booking, payments, and broad marketplace transactions are future scope.

### Account, owner profile, and pets

Discovery, provider profiles, and emergency help are public. Users can register/sign in to manage an owner profile (name, city/area, optional owner photo) and pets (details, care notes/reminders, optional photo). Pet creation must work without a photo. Clearly introduce registration/sign-in in Pets and You; never put a login wall in front of first-launch discovery or urgent care. Preserve the user's intended action/context through authentication.

### Emergency help

Keep Discovery and Emergency Help accessible on first launch. Provide two distinct pathways: Veterinary Emergency for urgent veterinary care and Rescue & Welfare for animal rescue/welfare services. Neither requires an account or location permission. Do not combine results or present one pathway as the other. Current/open/24-hour status appears only with reliable, fresh source data; advise calling to confirm changing hours. Never invent hotlines, contacts, coverage, official affiliation, or escalation promises.

## Navigation and core journeys

Four top-level destinations: Discover, Pets, Saved, You. Emergency entry points are on Discover, not a persistent tab.

Public: Discover → search/category → Results (List or Map) → Provider Profile → Call, Directions, or external booking/contact.

Personalized: Pets or You → sign in/register → return to the intended destination. Saved providers, owner profile, pets, reminders, and personal information require an account.

## Content integrity and layout fixtures

The following provider names/locations/statuses are test fixtures supplied for layout fit only. They are not evidence of live inventory and must not be published as production records without independent validation and approval:

- Baluarte des Animales — Alaminos City, Pangasinan — Veterinary — Community-listed
- 'Hello Pets' & Food Products Trading — Quezon City, Metro Manila — Pet Pharmacy — Community-listed
- Cats & Dogs Veterinary Clinic — Lingayen, Pangasinan — Veterinary — Verified
- Cebu Pet Wellness Center — Cebu City, Cebu — Grooming — Verified

Owner/pet layout fixtures: Camille Reyes · Quezon City; Mochi · Shih Tzu · 3 yrs · 5.4 kg; Anti-Rabies Booster · Due Dec 15. These are sample strings, not seeded user records.

Provider cards use actual provider photography only when it exists. Otherwise use custom category iconography; never use fake stock photography or generic images that imply they depict a provider. Community-listed and Verified are distinct, honestly styled states. Never fabricate reviews, prices, hours, availability, distance, verification, or service claims. Omit unknown fields or identify them as unknown.

## Product principles

- Put local usefulness and urgent access ahead of account conversion.
- Make location scope explicit; manual area selection is not precise device location.
- Keep provider identity, trust, and evidence honest.
- Design for one-handed use, variable connectivity, and long Filipino names/place names.
- Keep owner and pet photos optional.
- Preserve the distinction between veterinary emergency care and animal rescue/welfare.
- Support Android and iOS from the start, using each platform's navigation, safe areas, text scaling, and back behavior.

## Out of scope for V1

Training; adoption; pet-friendly places; native booking/payments; broad marketplace transactions; AI/chatbot discovery; provider social/community features; and provider self-service onboarding unless separately approved. Do not create fake production inventory or reviews.

## Open product decisions

Provider verification criteria; data sourcing, update ownership, and freshness; nationwide area-taxonomy maintenance; emergency directory sourcing/coverage/safety copy; review eligibility/moderation; authentication and account lifecycle; owner/pet photo storage and retention; health/care data fields and reminder/notification policy; language/localization; map SDK/location policy; and success measures beyond the 30-second usability goal.

## Specification acceptance

- Four active categories only; Training is post-V1.
- Public discovery, provider contact, and distinct emergency paths require no account.
- Owner and pet photos are optional.
- Nationwide Philippine area selection and Android/iOS support are explicit.
- All given provider and owner/pet examples are treated as layout fixtures only.
- This pass changes only docs/PRODUCT.md, docs/DESIGN-SYSTEM.md, and docs/UX.md; no src/ or supabase/ implementation is authorized.
