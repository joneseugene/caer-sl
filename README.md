# CAER-SL website and survey

The public website of the Centre for Academic Excellence and Research, Sierra Leone (CAER-SL), the online
**Annual National University Ranking and Graduate Employment Survey**, and the admin area that reads its responses.

- **Public pages:** home, the survey start page (`/survey`) and one page per respondent section (`/survey/[section]`). No account needed.
- **Auth pages:** `/login`, `/forgot-password`, `/reset-password`. Only the admin signs in.
- **Admin pages:** `/admin` (dashboard) and `/admin/responses`. Protected.
- Each email can submit each section once. Emails are stored only as a keyed hash.

## Getting started

```bash
npm install
cp .env.example .env.local          # then fill it in
npm run hash-password -- "a strong password"   # paste the output into .env.local
npm run dev
```

Open http://localhost:3000. Sign in at http://localhost:3000/login with `ADMIN_EMAIL` and your password.
Password reset emails are printed in the server log until a mail provider is set up.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run hash-password -- "…"` | Makes `ADMIN_PASSWORD_HASH` |

## How the code is organised

Feature-based: each feature owns its components, schemas, server actions and server code. `app/` only wires routes to features.

```
app/
  (public)/          public layout (header + footer): home, survey
  (auth)/            sign-in layout: login, forgot-password, reset-password
  admin/             admin layout with auth gate + sidebar
proxy.ts             fast redirect to /login when there's no admin cookie
config/              site facts, route map, navigation menus
components/ui/       reusable UI kit (Button, Field, Checkbox, Card, Alert, Icon, Logo…)
components/layout/   public site header and footer
hooks/               useFormValidation (browser-side Zod validation)
lib/                 form state helpers, shared validation rules
lib/server/          env, crypto, mailer, in-memory store (server only)
features/
  home/              home page sections and content
  survey/            respondent sections, start form, duplicate check, submission repository
  auth/              session, data access layer (requireAdmin), password reset, forms
  admin/             admin shell, dashboard, responses table, admin queries
```

### Adding things

- **A public page:** add `app/(public)/<name>/page.tsx`, put its UI in `features/<name>/`, add the URL to `config/routes.ts` and, if it belongs in the menu, to `publicNav` in `config/navigation.ts`.
- **An admin page:** add `app/admin/<name>/page.tsx` (it is protected by the admin layout), add it to `adminNav`, and call `requireAdmin()` in any server query or action it uses.
- **A form:** write a Zod schema in the feature's `schemas/`, a server action that returns `FormState`, and a client form that uses `useActionState` + `useFormValidation`. Both sides validate with the same schema.

### Validation

Forms validate twice with one Zod schema: in the browser for instant feedback (`hooks/use-form-validation.ts`), and again in the server action, which is the one that counts.

### Data storage (to do)

There is no database yet. Submissions, password reset tokens and a changed admin password live in memory and are lost on restart.
Each is behind a small repository interface, so a database only needs one new class per file:

- `features/survey/server/submission-repository.ts`
- `features/auth/server/admin-repository.ts`
- `features/auth/server/password-reset.ts`

Emails are sent by `lib/server/mailer.ts`, which logs them for now.

## Security notes

- Admin sessions are sealed, HTTP-only cookies (iron-session), checked in the admin layout and in every admin query (`requireAdmin`). `proxy.ts` is only a quick first check.
- Passwords use bcrypt. Login is rate-limited (5 tries per 15 minutes per email). Reset links work once and expire after 30 minutes. The forgot-password form gives the same answer whether or not the email exists.
- Set `SESSION_SECRET` (32+ characters) in production; the app refuses to start sessions without it.
