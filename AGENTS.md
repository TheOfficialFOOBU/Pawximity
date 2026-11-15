Pawximity is a production-quality React Native + Expo
pet-care marketplace.

Do not:
- invent UI patterns
- create arbitrary colors
- create arbitrary spacing
- introduce unnecessary dependencies
- redesign existing architecture without justification
- create fake production data
- bypass Supabase RLS
- build V2 features
- add Adoption to V1
- add pet-friendly places to V1
- make Android-only assumptions
- make iOS an afterthought
- overuse animations
- create dashboard-style UI where it isn't needed
- duplicate components

Always:
- use the Pawximity design tokens
- reuse existing components
- follow the UX architecture
- support Android and iOS
- use platform-native behavior where appropriate
- consider accessibility
- keep business logic separate from UI
- run typecheck/lint/tests after meaningful changes
- review the diff before finishing