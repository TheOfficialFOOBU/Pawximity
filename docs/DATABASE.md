# Pawximity Database and Supabase

## Status

Supabase is the planned backend, but no schema, policies, migrations, or client integration exist yet. The product brief does not define the entities or marketplace workflows, so this document intentionally does not invent tables.

## Security requirements

- Enable and enforce Row Level Security for user-accessible tables.
- Write policies that grant only the minimum access required for approved workflows.
- Never rely on client-side filtering as authorization.
- Never ship a Supabase service-role key or other privileged secret in the mobile application.
- Use publishable/anonymous client configuration only with RLS correctly configured.
- Validate authorization and ownership at database/API boundaries.
- Keep migrations versioned and review schema and policy changes together.

## Before schema implementation

Confirm user roles, data ownership, marketplace workflows, privacy and retention needs, and administrative access. Then document each table, relationship, constraint, and RLS policy before creating migrations.

