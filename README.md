# CAER-SL website and survey

The public website of the Centre for Academic Excellence and Research, Sierra Leone (CAER-SL), the online
**Annual National University Ranking and Graduate Employment Survey**, and the admin area that reads its responses.

- **Public pages:** home, the survey start page (`/survey`, or `/survey?survey=<slug>` for one survey) and one page per respondent section (`/survey/[section]`). No account needed.
- **Terms and privacy:** `/terms` and `/privacy`, once an admin has published them.
- **Auth pages:** `/login`, `/forgot-password`, `/reset-password`. For admins and reviewers.
- **Admin pages:** `/admin` (dashboard), `/admin/analytics` and `/admin/responses` for everyone who signs in; `/admin/questionnaire`, `/admin/surveys`, `/admin/universities`, `/admin/partners`, `/admin/legal` and `/admin/users` for admins only.
- Each email can submit each section once. Emails are stored only as a keyed hash.

## Getting started

```bash
npm install
cp .env.example .env.local          # then fill it in
npm run db:migrate   # creates the tables in Supabase (needs DIRECT_URL)
npm run db:seed:survey   # adds the first survey with the original questionnaire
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
| `npm run db:seed:survey` | Adds the original questionnaire; leaves existing sections alone |
| `npm run db:seed -- --email … --name …` | Creates an admin, or resets an existing user's name and password and makes them an admin |

## How the code is organised

Feature-based: each feature owns its components, schemas, server actions and server code. `app/` only wires routes to features.

```
app/
  (public)/          public layout (header + footer): home, survey
  (auth)/            sign-in layout: login, forgot-password, reset-password
  admin/             admin layout with auth gate + sidebar
proxy.ts             fast redirect to /login when there's no admin cookie
config/              site facts, route map, navigation menus
components/ui/       reusable UI kit (Button, Field, searchable Combobox, Checkbox, Card, Alert, Icon, Logo…)
components/layout/   public site header and footer
hooks/               useFormValidation (browser-side Zod validation)
lib/                 form state helpers, shared validation rules
lib/server/          env, crypto, mailer, in-memory store (server only)
features/
  home/              home page sections and content
  survey/            respondent sections, start form, duplicate check, submission repository
  auth/              session, data access layer (requireUser, requireAdmin), password reset, forms
  admin/             admin shell, dashboard, analytics, questionnaire editor, responses, surveys, universities, partners, users
  legal/             Terms & Conditions and Privacy Policy: public pages, versions, agreements
  partners/          partner logos and the list for the home page
```

### Adding things

- **A public page:** add `app/(public)/<name>/page.tsx`, put its UI in `features/<name>/`, add the URL to `config/routes.ts` and, if it belongs in the menu, to `publicNav` in `config/navigation.ts`.
- **An admin page:** add `app/admin/<name>/page.tsx` (it is protected by the admin layout), add it to `adminNav`, and call `requireAdmin()` in any server query or action it uses. If reviewers may see it, load the survey through `features/admin/server/survey-access.ts` instead, which checks they were given it.
- **A form:** write a Zod schema in the feature's `schemas/`, a server action that returns `FormState`, and a client form that uses `useActionState` + `useFormValidation`. Both sides validate with the same schema.

### Validation

Forms validate twice with one Zod schema: in the browser for instant feedback (`hooks/use-form-validation.ts`), and again in the server action, which is the one that counts.

### Surveys

An admin can run any number of surveys from `/admin/surveys`. Each has its own dates, wording, consent statement,
questionnaire and responses. A new survey starts as a draft, either blank or as a copy of another survey's questionnaire.

- **Dates:** start and end are optional and in GMT, which is Sierra Leone time. Without a start, a survey opens when it is
  published; without an end, it stays open until an admin ends it. The status (draft, scheduled, open, ended) is worked out
  from the dates on every request (`questionnaire/schedule.ts`), so nothing has to run at the closing time.
- **Closing is strict:** answers sent after the end are refused, even if the person started earlier.
- **Copies:** section slugs and question keys are unique across surveys, so a copy's get a suffix (`graduates-v2`,
  `C2_v2`). CSV headings leave the suffix out, so rounds can be compared.
- A survey with responses can't be deleted.

### Universities and partners

- **Universities** (`/admin/universities`) is one list, shared by every survey. A single choice question can take its options
  from it, and so can a table's rows or columns. It shows as a searchable dropdown that always ends with "Other (please specify)".
  Answers store the name a university was added with, so renaming one also renames it in past answers. One that has been
  chosen can be hidden but not deleted.
- **Partners** (`/admin/partners`) are shown on the home page with their logo, name and optional link. Logos are PNG, JPG or
  WebP, up to 2 MB, stored in the database and served from `/partners/[id]/logo`.

### Terms & Conditions and Privacy Policy

Admins write both at `/admin/legal` in a formatted text editor (Tiptap, `components/rich-text/`).

- **Drafts and versions:** typing is saved as a draft. Publishing makes it the next version, which can't be edited or
  deleted afterwards. A starting text is provided; its "[Add …]" gaps must be filled in before it can be published.
- **Agreeing:** once a document is published, nobody can begin a survey without agreeing to it. If a new version comes out
  while someone has the start page open, they have to read and agree again.
- **The record:** each agreement is a row in `survey_agreements` with the time and the exact versions. The response links to
  it, and it is shown on the response and in the CSV (`agreed_at`, `terms_version`, `privacy_version`).
- **Safe text:** texts are stored as JSON, not HTML. `lib/rich-text.ts` keeps only known formatting and safe links. A new
  kind of formatting has to be added there, in `extensions.ts` and in `rich-text.tsx`.

### Roles

| Role | Can do |
| --- | --- |
| Admin | Everything, in every survey |
| Reviewer | View the dashboard, analytics and responses, and export CSV, for the surveys an admin gave them |

Admins add people at `/admin/users`. The app shows a one-time link, valid for 7 days, for the new person to choose a
password. It isn't emailed: send it to them yourself. Changes to a role or its surveys apply on the person's next request.

### The questionnaire

Sections, parts, questions and options live in the database and are managed at `/admin/questionnaire`. A change is live
on the next page view. The original questionnaire is written down in `features/survey/seed/`; `npm run db:seed:survey`
loads it. That command only adds sections that are missing, so it never undoes an admin's changes.

- **Types:** text, number, single choice, multiple choice, 1 to 5 rating, rating grid and table (fixed rows, or rows the
  respondent adds). Each type's settings are in `survey_questions.config`.
- **Required:** an admin decides this for each question. It is marked with a red star, and checked only for people who
  are asked the question, so a hidden follow-up never holds anyone up.
- **Follow-ups:** a question can depend on any earlier question in its section: one of its options, a number or a table's
  total (more, less, equal), or simply being answered (`questionnaire/conditions.ts`). It can also be skipped when an
  earlier question already has the answer. Hidden follow-ups are never saved. After every admin change the whole section is checked (`questionnaire/rules.ts`), and a
  change that would leave a question waiting for an impossible answer is refused.
- **Past answers stay readable:** answers are stored by question key and option value, which never change, so wording can.
  Questions with answers can be deactivated but not deleted, their type is fixed, and removed options are kept as inactive.

`features/survey/server/survey.ts` loads the questionnaire: `getSurvey(id)` for the admin area (everything), and
`listOpenSurveys()` and `getOpenSection()` for respondents (open surveys, active sections). One renderer (`features/survey/components/questions/`) draws every type,
and one validator (`questionnaire/validate.ts`) checks answers in the browser and again on the server. A question can
be skipped unless an admin made it required; check that the consent statement still says the same.

Answers are saved as a draft in the browser as people go, and submitted once at the end.

### Data storage

PostgreSQL on Supabase, through Drizzle (`lib/db/schema.ts`, migrations in `drizzle/`):

- `submissions`: one row per completed section, answers as JSON. A unique index on (email hash, section) makes
  the database itself refuse a second submission.
- `surveys`: each survey's name, dates, wording and consent statement.
- `survey_sections`, `survey_parts`, `survey_questions`, `survey_options`: the questionnaire.
- `universities`, `partners`: the lists above.
- `legal_versions`, `survey_agreements`: the terms and privacy texts, and who agreed to which version (email as a hash).
- `users`: people who can sign in to the admin area (email, name, role, bcrypt password hash).
- `survey_reviewers`: which surveys each reviewer can see.
- `password_reset_tokens`: hashed one-time reset tokens.

Row level security is on for every table with no policies, so Supabase's public REST API can't read them. The app
connects as the database owner. Without `DATABASE_URL`, local development keeps survey data in memory, and nobody can sign in to the admin area.

Responses can be filtered by section, opened one by one, and downloaded per section as CSV.

Emails are sent by `lib/server/mailer.ts`, which logs them for now.

## Security notes

- Admin sessions are sealed, HTTP-only cookies (iron-session), checked in the admin layout and in every admin query and action (`requireUser`, `requireAdmin`). The role is read from the database each time, not from the cookie. `proxy.ts` is only a quick first check.
- Passwords use bcrypt. Login is rate-limited (5 tries per 15 minutes per email). Reset links work once and expire after 30 minutes; links for new users last 7 days. The forgot-password form gives the same answer whether or not the email exists.
- Set `SESSION_SECRET` (32+ characters) in production; the app refuses to start sessions without it.
