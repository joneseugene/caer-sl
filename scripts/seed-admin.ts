/**
 * Creates an admin account, or updates the name and password of an existing
 * one and makes it an admin. Other people are added in the admin area, under Users.
 *
 *   npm run db:seed -- --email you@example.com --name "Eugene"
 *
 * You'll be asked for the password (so it doesn't end up in your shell history).
 * It can also come from --password or ADMIN_SEED_PASSWORD, and the email and name
 * from ADMIN_SEED_EMAIL and ADMIN_SEED_NAME. Uses DIRECT_URL or DATABASE_URL.
 */
import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import { z } from "zod";
import { users } from "../lib/db/schema";
import { emailField, passwordField } from "../lib/validation";

loadEnvConfig(process.cwd());

// Reads answers line by line, so it works both typed and piped.
let prompt: ReturnType<typeof createInterface> | undefined;
let lines: AsyncIterator<string> | undefined;
async function ask(question: string): Promise<string> {
  prompt ??= createInterface({ input: process.stdin });
  lines ??= prompt[Symbol.asyncIterator]();
  process.stdout.write(question);
  const { value, done } = await lines.next();
  if (!process.stdin.isTTY) process.stdout.write("\n");
  return done ? "" : String(value).trim();
}

async function main() {
  const { values } = parseArgs({
    options: { email: { type: "string" }, name: { type: "string" }, password: { type: "string" } },
  });

  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("Set DIRECT_URL or DATABASE_URL in .env.local first.");

  const input = {
    email: values.email ?? process.env.ADMIN_SEED_EMAIL ?? (await ask("Admin email: ")),
    name: values.name ?? process.env.ADMIN_SEED_NAME ?? (await ask("Admin name: ")),
    password: values.password ?? process.env.ADMIN_SEED_PASSWORD ?? (await ask("Password (10+ characters, a letter and a number): ")),
  };

  prompt?.close();

  const parsed = z
    .object({ email: emailField, name: z.string().trim().min(1, "Enter a name.").max(100), password: passwordField })
    .safeParse(input);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) console.error(`✗ ${String(issue.path[0])}: ${issue.message}`);
    process.exit(1);
  }

  const { email, name, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);
  const client = postgres(url, { prepare: false, max: 1 });
  try {
    const [row] = await drizzle(client)
      .insert(users)
      .values({ email, name, passwordHash, role: "admin" })
      .onConflictDoUpdate({ target: users.email, set: { name, passwordHash, role: "admin", updatedAt: new Date() } })
      .returning({ id: users.id, email: users.email, createdAt: users.createdAt, updatedAt: users.updatedAt });
    const action = row.createdAt.getTime() === row.updatedAt.getTime() ? "Created" : "Updated";
    console.log(`✓ ${action} admin ${row.email}. Sign in at /login.`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(`✗ ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
