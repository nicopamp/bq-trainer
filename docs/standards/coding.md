# Coding Standards

Agent-first reference. Follow these rules unless existing code contradicts them — in that case, match the local pattern and note the deviation in your PR.

## TypeScript

- No `any`. Use `unknown` for truly unknown shapes; narrow before use.
- Let TypeScript infer return types for local functions. Annotate return types on exported functions and server actions.
- Zod schemas in `lib/actions/schemas.ts` are the source of truth for runtime types at server-action boundaries — infer TypeScript types with `z.infer<typeof …>`.

## Components

- **Server by default.** Add `'use client'` only when the component needs browser APIs (`window`, `speechSynthesis`, `SpeechRecognition`), `useState`/`useEffect`, or event handlers on interactive elements.
- Don't prop-drill more than one level. If data needs to go deeper, restructure to pass it as children or move fetching to a closer server component.
- One component per file.

## Naming

| Thing | Convention |
|---|---|
| Components, types, interfaces | PascalCase |
| Files in `app/` | PascalCase for component files (`DrillClient.tsx`); lowercase for route files (`page.tsx`, `layout.tsx`) |
| Files in `lib/`, `components/` | kebab-case |
| Functions, variables | camelCase |
| Hooks | camelCase with `use` prefix (`useSpeechRecognition`) |
| Constants | SCREAMING_SNAKE_CASE |

## Styling

- Use design tokens from `app/globals.css`. Never hardcode colors — use `var(--saffron-500)`, `var(--leaf-500)`, etc.
- No inline `font-family` declarations. Use `.t-display`, `.t-mono`, `.eyebrow` utility classes.
- Inline `style` props only for genuinely dynamic values (computed widths, animation values). Never for color, font, or spacing that has a token.

## Data access

- Server components fetch from Supabase directly via `lib/supabase/server.ts`.
- Client components that mutate call server actions in `lib/actions.ts`.
- Never import `lib/supabase/server.ts` into a client component.
- Never reference `SUPABASE_SERVICE_ROLE_KEY` in `app/` or `lib/` code — CI enforces this with a grep check.
- Validate all server-action input with Zod as the first line of the action body.

## Comments

Write no comments by default. Add one only when the WHY is non-obvious: a hidden constraint, a workaround for a specific bug, behavior that would surprise a reader. Never explain what the code does — names do that.

## Error handling

Only validate and handle errors at system boundaries: server actions, external API calls. Trust internal code and framework guarantees. Don't add defensive checks for scenarios that can't happen.
