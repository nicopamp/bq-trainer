# Profiles table for user identity data

## Context
User identity data (full name, quiz category, church) needs a storage location. The app is expected to grow toward team and coach features that require typed, relational data. The two candidate locations are Supabase auth user metadata and a dedicated Postgres table.

## Decision
Store user identity data in a dedicated `profiles` table in Postgres. The row is created by a server action at the end of onboarding, not by a DB trigger.

## Alternatives considered
- **Supabase auth user metadata** — rejected because it is an untyped JSON blob with no schema enforcement, no RLS-style access control beyond auth ownership, and no foreign-key relationships. Migrating away from it once data accumulates would be painful.
- **DB trigger to auto-create profile row** — rejected because a trigger would insert an empty row immediately on user creation, wrong semantics for required fields (name, church) that should only exist once the user has provided them.

## Consequences
- `profiles` supports typed columns, constraints, and future joins (e.g., a `teams` table referencing `profiles.user_id`).
- A profile row only exists after onboarding completes — any code that reads profile data must handle the case where onboarding was abandoned mid-flow.
