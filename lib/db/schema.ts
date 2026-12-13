import { index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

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

/** Admin password changed through "reset password" (overrides ADMIN_PASSWORD_HASH). */
export const adminCredentials = pgTable("admin_credentials", {
  adminId: text("admin_id").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One-time password reset tokens. Only a SHA-256 hash of each token is stored. */
export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    tokenHash: text("token_hash").primaryKey(),
    adminId: text("admin_id").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("password_reset_tokens_admin_idx").on(t.adminId)],
);
