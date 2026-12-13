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
npm run db:migrate   # creates the tables in Supabase (needs DIRECT_URL)
npm run db:seed -- --email you@example.com --name "Your Name"   # creates an admin; asks for the password
npm run dev
```

Open http://localhost:3000. Sign in at http://localhost:3000/login with the email and password you gave `db:seed`.
Password reset emails are printed in the server log until a mail provider is set up.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run db:migrate` | Applies migrations in `drizzle/` to the database |
| `npm run db:generate` | Writes a new migration after you change `lib/db/schema.ts` |
| `npm run db:studio` | Browses the database |
| `npm run db:seed -- --email … --name …` | Creates an admin, or resets an existing admin's name and password |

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

### The questionnaire

Each respondent section is data, in `features/survey/questionnaire/sections/` (one file per section, A to F),
split into Part 1 and Part 2 as on the paper form. Question types: text, number, single choice, multiple choice,
1 to 5 rating, rating grid and table (fixed rows or rows the respondent adds). Options like "Other (please specify)",
"tick up to three", "None of the above", follow-ups shown only after a certain answer (`showIf`), computed totals and
"can't be more than" checks are settings on the question.

One renderer (`features/survey/components/questions/`) draws every type, and one validator (`questionnaire/validate.ts`)
checks answers in the browser before moving on and again on the server before saving. To change a question, edit the
section file; nothing else needs to change. Every question can be skipped, as the consent statement promises.

Answers are saved as a draft in the browser as people go, and submitted once at the end.

### Data storage

PostgreSQL on Supabase, through Drizzle (`lib/db/schema.ts`, migrations in `drizzle/`):

- `submissions`: one row per completed section, answers as JSON. A unique index on (email hash, section) makes
  the database itself refuse a second submission.
- `admin_users`: people who can sign in to the admin area (email, name, bcrypt password hash).
- `password_reset_tokens`: hashed one-time reset tokens.

Row level security is on for all three tables with no policies, so Supabase's public REST API can't read them. The app
connects as the database owner. Without `DATABASE_URL`, local development keeps survey data in memory, and nobody can sign in to the admin area.

Admins can filter responses by section, open any response, and download a section as CSV.

Emails are sent by `lib/server/mailer.ts`, which logs them for now.

## Security notes

- Admin sessions are sealed, HTTP-only cookies (iron-session), checked in the admin layout and in every admin query (`requireAdmin`). `proxy.ts` is only a quick first check.
- Passwords use bcrypt. Login is rate-limited (5 tries per 15 minutes per email). Reset links work once and expire after 30 minutes. The forgot-password form gives the same answer whether or not the email exists.
- Set `SESSION_SECRET` (32+ characters) in production; the app refuses to start sessions without it.
