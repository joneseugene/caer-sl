import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema, type Database } from "@/lib/db/client";
import type { UserRole } from "@/lib/user-roles";
import { isUuid } from "@/lib/validation";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  /** Null until an invited person chooses a password. */
  passwordHash: string | null;
};

export interface AdminRepository {
  findByEmail(email: string): Promise<AdminUser | null>;
  findById(id: string): Promise<AdminUser | null>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
}

/** Admins and reviewers live in the users table. */
class PostgresAdminRepository implements AdminRepository {
  constructor(private db: Database) {}

  async findByEmail(email: string) {
    const [row] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email.trim().toLowerCase()))
      .limit(1);
    return row ?? null;
  }

  async findById(id: string) {
    if (!isUuid(id)) return null;
    const [row] = await this.db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
    return row ?? null;
  }

  async updatePassword(id: string, passwordHash: string) {
    await this.db
      .update(schema.users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(schema.users.id, id));
  }
}

/** Without a database there are no admin accounts, so nobody can sign in. */
class NoAdminRepository implements AdminRepository {
  async findByEmail() {
    console.warn("[auth] Admin sign-in needs DATABASE_URL and an admin created with `npm run db:seed`.");
    return null;
  }
  async findById() {
    return null;
  }
  async updatePassword() {}
}

export function getAdminRepository(): AdminRepository {
  const db = getDb();
  return db ? new PostgresAdminRepository(db) : new NoAdminRepository();
}
