import {
  boolean,
  customType,
  date,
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
import { sql } from "drizzle-orm";
import type { LegalKind } from "@/features/legal/documents";
import type { RichNode } from "../rich-text";
import type { UserRole } from "../user-roles";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

/** One completed respondent section. The email is stored only as a keyed hash. */
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    section: text("section").notNull(),
    emailHash: text("email_hash").notNull(),
    answers: jsonb("answers").$type<Record<string, unknown>>().notNull(),
    /** What the person agreed to before they began. Null: nothing was published to agree to. */
    agreementId: uuid("agreement_id").references((): AnyPgColumn => surveyAgreements.id),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // The database itself enforces "one submission per email per section".
    uniqueIndex("submissions_email_section_unique").on(t.emailHash, t.section),
    index("submissions_section_idx").on(t.section),
    index("submissions_submitted_at_idx").on(t.submittedAt),
  ],
);

/** People who can sign in to the admin area. Admins add them there; `npm run db:seed` creates the first one. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Stored lower-case. */
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  /** Null until an invited person chooses a password. */
  passwordHash: text("password_hash"),
  /** "admin" manages everything; "reviewer" reads the results of the surveys in survey_reviewers. */
  role: text("role").$type<UserRole>().notNull().default("reviewer"),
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

/* ---------- Surveys ---------- */

export const surveys = pgTable("surveys", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Used in links to the survey, so it never changes. */
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** Which round this is, e.g. "2026/27". */
  edition: text("edition").notNull(),
  headline: text("headline").notNull(),
  intro: text("intro").notNull(),
  /** What people agree to before they take part. */
  consent: text("consent").notNull(),
  minutes: integer("minutes").notNull(),
  /** Off: a draft that only admins can see, whatever its dates. */
  published: boolean("published").notNull().default(false),
  /** Open from this moment. Null: as soon as it is published. */
  startsAt: timestamp("starts_at", { withTimezone: true }),
  /** Closed from this moment. Null: until someone ends it. */
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Which surveys a reviewer may see. Admins see them all. */
export const surveyReviewers = pgTable(
  "survey_reviewers",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    surveyId: uuid("survey_id")
      .notNull()
      .references(() => surveys.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.surveyId] }), index("survey_reviewers_survey_idx").on(t.surveyId)],
);

/* ---------- Terms and privacy ---------- */

/**
 * Every version of the Terms & Conditions and the Privacy Policy. A published
 * version never changes: people agreed to those exact words. Each kind has at
 * most one draft, which becomes the next version.
 */
export const legalVersions = pgTable(
  "legal_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").$type<LegalKind>().notNull(),
    version: integer("version").notNull(),
    /** See lib/rich-text.ts. */
    content: jsonb("content").$type<RichNode>().notNull(),
    /** Null: still a draft. */
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedBy: uuid("published_by").references(() => users.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("legal_versions_kind_version_unique").on(t.kind, t.version),
    uniqueIndex("legal_versions_one_draft").on(t.kind).where(sql`${t.publishedAt} is null`),
  ],
);

/** One row each time someone agrees on the start page, even if they never submit. */
export const surveyAgreements = pgTable(
  "survey_agreements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    emailHash: text("email_hash").notNull(),
    section: text("section").notNull(),
    /** The exact versions shown. Null when that document wasn't published yet. */
    termsId: uuid("terms_id").references(() => legalVersions.id),
    privacyId: uuid("privacy_id").references(() => legalVersions.id),
    agreedAt: timestamp("agreed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("survey_agreements_terms_idx").on(t.termsId), index("survey_agreements_privacy_idx").on(t.privacyId)],
);

/* ---------- Managed lists ---------- */

/** The universities people choose from in survey forms. */
export const universities = pgTable(
  "universities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** What answers store: the name it was added with. It never changes, so the name can be corrected. */
    value: text("value").notNull().unique(),
    name: text("name").notNull(),
    /** Off: no longer offered, but still read in past answers. */
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("universities_name_unique").on(sql`lower(${t.name})`)],
);

/** Organisations shown on the home page. */
export const partners = pgTable("partners", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  url: text("url"),
  /** The image file itself. Logos are small, so they need no separate file storage. */
  logo: bytea("logo").notNull(),
  logoType: text("logo_type").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ---------- Public website ---------- */

/**
 * The wording of one part of the public website, e.g. "hero". A part without a
 * row shows its starting text from the code. See features/site-content.
 */
export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  content: jsonb("content").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
});

/** Events CAER-SL has held or taken part in, shown on the website. */
export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** In the event's web address. Set once, so shared links keep working. */
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    /** See lib/rich-text.ts. */
    details: jsonb("details").$type<RichNode>().notNull(),
    startsOn: date("starts_on", { mode: "date" }).notNull(),
    /** Null: a one-day event. */
    endsOn: date("ends_on", { mode: "date" }),
    location: text("location"),
    url: text("url"),
    urlLabel: text("url_label"),
    /** Optional, like the logo of a partner: stored in the database. */
    image: bytea("image"),
    imageType: text("image_type"),
    /** Describes the picture for people who can't see it. */
    imageAlt: text("image_alt"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("events_starts_on_idx").on(t.startsOn)],
);

/** What people say about CAER-SL. The home page shows them once there are enough. */
export const testimonials = pgTable("testimonials", {
  id: uuid("id").primaryKey().defaultRandom(),
  quote: text("quote").notNull(),
  name: text("name").notNull(),
  /** e.g. "Student, Fourah Bay College". */
  role: text("role"),
  photo: bytea("photo"),
  photoType: text("photo_type"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** The people on the Team page, in the order admins set. */
export const teamMembers = pgTable(
  "team_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    /** Their job, e.g. "Chief Executive Officer". */
    role: text("role").notNull(),
    bio: text("bio"),
    /** A profile page, e.g. LinkedIn. */
    url: text("url"),
    photo: bytea("photo"),
    photoType: text("photo_type"),
    /** Smaller comes first. */
    position: integer("position").notNull().default(0),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("team_members_position_idx").on(t.position)],
);

/** Sent with the contact form on the website. */
export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    organisation: text("organisation"),
    /** One of contactTopics in features/contact. */
    topic: text("topic").notNull(),
    message: text("message").notNull(),
    /** When an admin first opened it. Null: new. */
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contact_messages_created_at_idx").on(t.createdAt)],
);

/* ---------- The questionnaire ---------- */

/** A group of respondents and the questions they answer. */
export const surveySections = pgTable("survey_sections", {
  /** Unique across all surveys. Used in URLs and in submissions.section, so it never changes. */
  slug: text("slug").primaryKey(),
  surveyId: uuid("survey_id")
    .notNull()
    .references(() => surveys.id),
  letter: text("letter").notNull(),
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
}, (t) => [uniqueIndex("survey_sections_survey_letter_unique").on(t.surveyId, t.letter)]);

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
    /** How that answer is judged, e.g. "more". Null: it has to be one of the values. */
    showIfTest: text("show_if_test"),
    /** The answers to wait for, or the number to compare with. */
    showIfValues: text("show_if_values").array(),
    /** Whoever is asked this can't leave it blank. */
    required: boolean("required").notNull().default(false),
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
