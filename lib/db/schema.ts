import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

/** One completed respondent section. The email is stored only as a keyed hash. */
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    section: text("section").notNull(),
    emailHash: text("email_hash").notNull(),
    answers: jsonb("answers").$type<Record<string, unknown>>().notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // The database itself enforces "one submission per email per section".
    uniqueIndex("submissions_email_section_unique").on(t.emailHash, t.section),
    index("submissions_section_idx").on(t.section),
    index("submissions_submitted_at_idx").on(t.submittedAt),
  ],
);

/** People who can sign in to the admin area. Create them with `npm run db:seed`. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Stored lower-case. */
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One-time password reset tokens. Only a SHA-256 hash of each token is stored. */
export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    tokenHash: text("token_hash").primaryKey(),
    adminId: uuid("admin_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("password_reset_tokens_admin_idx").on(t.adminId)],
);

/* ---------- The questionnaire ---------- */

/** A group of respondents and the questions they answer. */
export const surveySections = pgTable("survey_sections", {
  /** Used in URLs and in submissions.section, so it never changes. */
  slug: text("slug").primaryKey(),
  letter: text("letter").notNull().unique(),
  title: text("title").notNull(),
  icon: text("icon").notNull(),
  choice: text("choice").notNull(),
  examples: text("examples").notNull(),
  greeting: text("greeting").notNull(),
  why: text("why").notNull(),
  haveReady: text("have_ready").notNull(),
  privacy: text("privacy").notNull(),
  position: integer("position").notNull(),
  active: boolean("active").notNull().default(false),
});

/** One step of a section's form. */
export const surveyParts = pgTable(
  "survey_parts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sectionSlug: text("section_slug")
      .notNull()
      .references(() => surveySections.slug, { onDelete: "cascade" }),
    title: text("title").notNull(),
    position: integer("position").notNull(),
  },
  (t) => [index("survey_parts_section_idx").on(t.sectionSlug)],
);

export const surveyQuestions = pgTable(
  "survey_questions",
  {
    /** The key of this question's answer in submissions.answers, so it never changes. */
    key: text("key").primaryKey(),
    partId: uuid("part_id")
      .notNull()
      .references(() => surveyParts.id),
    /** What respondents see, e.g. "A6". A question and its follow-ups can share one. */
    number: text("number").notNull(),
    type: text("type").notNull(),
    label: text("label").notNull(),
    help: text("help"),
    /** Settings that only some types have: limits, units, table columns… */
    config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
    /** Tells reports what the answer means: "region" or "name". */
    role: text("role"),
    /** Ask this only when that question has one of these answers. */
    showIfQuestion: text("show_if_question").references((): AnyPgColumn => surveyQuestions.key),
    showIfValues: text("show_if_values").array(),
    position: integer("position").notNull(),
    active: boolean("active").notNull().default(true),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("survey_questions_part_idx").on(t.partId),
    index("survey_questions_show_if_idx").on(t.showIfQuestion),
  ],
);

/** The options of a choice question, the items of a rating grid, or the fixed rows of a table. */
export const surveyOptions = pgTable(
  "survey_options",
  {
    questionKey: text("question_key")
      .notNull()
      .references(() => surveyQuestions.key, { onDelete: "cascade" }),
    /** What answers store. It never changes, so the label can be reworded. */
    value: text("value").notNull(),
    label: text("label").notNull(),
    /** Can't be ticked together with other options, e.g. "None of the above". */
    exclusive: boolean("exclusive").notNull().default(false),
    position: integer("position").notNull(),
    /** Off: no longer offered, but still read in past answers. */
    active: boolean("active").notNull().default(true),
  },
  (t) => [primaryKey({ columns: [t.questionKey, t.value] })],
);
