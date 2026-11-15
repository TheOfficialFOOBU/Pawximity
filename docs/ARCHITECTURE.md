# Pawximity Architecture

## Target stack

- Expo and React Native
- TypeScript
- Expo Router for file-based navigation
- Supabase for backend services when requirements and schema are approved

Dependencies should be added only when a required capability is not adequately served by the platform or an existing project dependency.

## Proposed organization

Keep route composition, presentation, domain behavior, and backend access distinct. Start with a small structure and grow only when real features require it:

```text
app/                 Expo Router route files and layouts
src/components/      Reusable, feature-neutral UI
src/features/        Feature-specific UI and domain behavior
src/lib/             Shared platform and service clients
src/theme/           Design tokens and theme access
```

Route files should compose feature screens and own navigation concerns, not become a home for domain or database logic. Feature modules should own their business rules. Shared components should be extracted when they are genuinely reused.

## Expo Router conventions

- Use the `app/` directory for routes and layouts.
- Keep route names aligned with approved user journeys.
- Use typed route support where available in the selected Expo setup.
- Add platform-specific files only for a real native difference, with behavior maintained on both platforms.

## Configuration and secrets

- Keep public client configuration separate from privileged server credentials.
- Only expose values intended for a mobile client through Expo public environment variables.
- Never commit secrets. Use local ignored environment files and deployment-managed secrets.
- Validate required configuration at the service boundary and fail with a clear, non-sensitive error.

## Current state

This is a documentation-only foundation. No Expo app, package manifest, route tree, or Supabase client exists yet. Create the minimum runnable app only after the initial package/runtime setup is approved; do not invent product screens as scaffolding.

