# Pawximity

Pawximity is a Philippines-first pet-care discovery product, initially serving Metro Manila. Its tagline is **“Everything your pet needs, closer.”** Follow the approved product scope in `docs/PRODUCT.md` and the authority/workflow below.

## Authority and workflow

- Product requirements and priorities: approved Pawximity product specification plus ChatGPT.
- UX architecture, accessibility, interaction, mobile UX, and design systems: UI/UX Pro Max (`.agents/skills/ui-ux-pro-max/SKILL.md`).
- Visual design, premium feel, composition, polish, and anti-generic critique: Taste (`taste-skill:design-taste-frontend`).
- Simplicity, YAGNI, and architecture discipline: Ponytail (`ponytail:ponytail`).
- Implementation and orchestration: Codex.
- Final product, UX, and QA judgment: ChatGPT.

Read this file, relevant product documentation, and applicable specialist instructions before work. Do not independently invent product requirements or visual direction. Keep confirmed decisions separate from open decisions; resolve product ambiguity with the authority above. For product work, establish scope and acceptance criteria before implementation, consult applicable UX/design skills, implement the smallest complete change, then review the result against requirements and platform/accessibility needs. Do not begin implementation when the task is a specification/foundation pass.

## Product and platform guardrails

- V1 is a provider discovery and pet-care support product as specified in `docs/PRODUCT.md`; do not expand it with unapproved features.
- Adoption is out of V1. Pet-friendly places are future scope.
- Native booking, payments, and broad marketplace transactions are future scope; V1 uses external booking/contact actions.
- Android-first development; architecturally support both Android and iOS from the beginning. Do not make iOS an afterthought.
- Browsing does not require an account. Accounts are required only for personalized features such as saving providers, pets, reminders, reviews, and personal information.
- Emergency is not a permanent bottom tab and veterinary emergency must remain distinct from animal rescue/welfare.

## Do not

- Invent UI patterns, product behavior, requirements, or visual direction.
- Create arbitrary colors or spacing; use approved Pawximity design tokens.
- Introduce unnecessary dependencies or redesign architecture without justification.
- Create fake production data or duplicate components.
- Bypass Supabase Row Level Security or expose privileged secrets.
- Build V2 features, add Adoption to V1, or add pet-friendly places to V1.
- Make Android-only assumptions, overuse animation, or create dashboard-style UI where it is not needed.

## Always

- Use approved product requirements and design tokens; reuse existing components and follow the documented UX architecture.
- Support Android and iOS, with platform-native behavior where appropriate.
- Consider accessibility, including touch targets, readable contrast, accessible labels, and assistive technology behavior.
- Keep business logic separate from UI and enforce authorization at trusted boundaries.
- Run typecheck/lint/tests after meaningful implementation changes and review the diff before finishing.
- Do not create the Expo application, screens, or placeholder app code during a foundation/specification pass.
