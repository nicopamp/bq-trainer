# Security baseline

## Context
As BQ Trainer moved from prototype to production, several low-cost security gaps were worth closing:

- Server actions trusted their TypeScript types at runtime — a crafted call could supply `grade: 99`, a 10 MB transcript, or an out-of-range chapter number.
- No security headers shipped (no HSTS, X-Frame-Options, CSP, Permissions-Policy).
- `/api/test/sign-in` was gated only by `NODE_ENV !== "production"` — a single misconfiguration could turn it into a credential-spraying surface.
- `/auth/callback` reflected the `next` query parameter directly into a redirect without validation — a latent open redirect.
- RLS policies used `FOR ALL USING (auth.uid() = user_id)` and relied on Postgres falling back from `USING` to `WITH CHECK` implicitly, making intent non-obvious.
- The `verses` table had no write restriction on the `authenticated` role — the public read-only nature was implied, not enforced.
- No SAST, secret scanning, or structured dependency management in CI.

**Threat model: casual abuse and accidental footguns.** BQ Trainer is a hobby app with a small known user base, no payments, and minimal PII (email, name, church, quiz category). We defend against curious authenticated users poking server actions, bot abuse of auth surfaces, dependency drift introducing CVEs, and accidental RLS regressions. We are not defending against determined attackers, nation-states, or insider threats.

## Decision
Adopt a lightweight security baseline covering input validation (Zod + DB constraints), HTTP security headers, auth surface hardening, explicit RLS policies, and CI-integrated scanning (CodeQL, Gitleaks, Dependabot). Scoped to the threat model above.

## Implementation decisions

### 1. Zod validation at every server-action boundary, DB CHECK constraints as backstop

Zod schemas live in `lib/actions/schemas.ts`. Each server action calls `schema.parse(input)` as its first line. TypeScript parameter types are inferred with `z.infer<typeof …>`. DB CHECK constraints mirror critical invariants so the DB rejects abuse even from code paths that bypass the server actions.

Key caps: `grade` ∈ {1,2,3,4}; `transcript` ≤ 2000 chars; `durationMs` 0–600 000; `accuracy` 0–1; `nextStep` 0–5; event `name` 1–80 chars; `endChapter` 1–150; profile `fullName` 1–80 chars; `church` 1–120 chars.

**Accepted over:** DB-only validation (opaque application errors) or app-only validation (no backstop if a future code path bypasses the schema).

### 2. Baseline security headers in `next.config.ts`

Applied to all routes: `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: microphone=(self), camera=(), geolocation=(), payment=(), usb=()`.

**Accepted over:** individual route-level headers — a single place is easier to audit and less likely to be missed on new routes.

### 3. Content-Security-Policy in Report-Only mode first

The codebase uses `style={{…}}` inline styles and Next.js inlines hydration data into `<script>` tags. Enforcing CSP immediately would require `'unsafe-inline'` for both or a large refactor. Report-Only mode lets us observe violations across all flows before deciding whether to enforce.

The `connect-src` directive is built from `NEXT_PUBLIC_SUPABASE_URL` at build time. Flip to `Content-Security-Policy` after one quiet week of observation in DevTools.

**Accepted over:** enforcing CSP on day one.

### 4. Double-gated test sign-in route

The route requires both `NODE_ENV !== "production"` and a constant-time match against `E2E_TEST_SECRET` (from the `x-test-secret` header). Returns 404 on failure so the endpoint's existence is not acknowledged.

**Accepted over:** relying solely on `NODE_ENV` — a single misconfiguration would silently open the route.

### 5. Path-only validation on auth callback redirect (`safeNextPath`)

`lib/auth/safeRedirect.ts` exports `safeNextPath(raw, fallback?)`. Returns the fallback (`/home`) unless `raw` starts with a single `/`, does not start with `//` or `/\`, and is not an absolute URL.

### 6. Explicit `USING … WITH CHECK` on every RLS policy; revoke writes on `verses`

Every RLS policy on user tables is rewritten to `USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`. `REVOKE INSERT, UPDATE, DELETE ON verses FROM authenticated` enforces the read-only nature of the KJV source table.

**Accepted over:** relying on Postgres implicit fallback from `USING` to `WITH CHECK`.

### 7. CodeQL + Gitleaks in CI; `npm audit` as non-blocking warning; `SERVICE_ROLE_KEY` guard

CodeQL (GitHub-native, free for public repos) and Gitleaks cover the most important classes of bugs without a paid dependency. `npm audit --audit-level=high` runs as a non-blocking warning. A CI step greps `app/ lib/ components/` for `SERVICE_ROLE` and fails on match. Dependabot opens weekly grouped PRs (prod deps, dev deps, Actions).

**Explicitly rejected:** Semgrep (overkill), Snyk/Socket.dev (paid tiers needed for useful signal), DAST, SBOM, commit signing, CSP `report-uri` endpoint.

### 8. No app-side rate limiting

Supabase's built-in auth rate limits are sufficient at current scale. Adding KV introduces a paid dependency not warranted until the user base grows significantly.

## Alternatives considered
Deferring security hardening to a future milestone — rejected because the cost of retrofitting input validation and RLS clarity grows with codebase size, and the specific gaps were low-effort to close at the time. Per-decision alternatives are noted inline above.

## Consequences
- The calculus above changes if the user base grows beyond hobby scale (add rate limiting), payments are added (PCI-DSS scope change), multi-tenant features arrive (audit every cross-user data path), or an actual abuse incident occurs.
- CSP Report-Only should be flipped to enforcement after one quiet week of observation.

## Manual settings (outside the codebase)
The repo owner must apply once in GitHub Settings → Code security:

- **Enable Secret scanning** — GitHub's partner-backed scanner catches common secret patterns at push time.
- **Enable Push protection** — Blocks pushes that contain detected secrets.

These are not automatable via code. This ADR is the authoritative reminder.

## Related issues
- #62 — Zod validation at server-action boundaries + DB CHECK constraints
- #63 — Explicit RLS policies (USING + WITH CHECK) + revoke writes on `verses`
- #64 — Baseline security headers
- #65 — Double-gated `/api/test/sign-in` with `E2E_TEST_SECRET`
- #66 — Safe redirect validation on `/auth/callback`
- #67 — Content-Security-Policy in Report-Only mode
- #68 — CI scanning (CodeQL, Gitleaks, `npm audit`, `SERVICE_ROLE_KEY` guard, Dependabot)
- #69 — This ADR and `SECURITY.md`
