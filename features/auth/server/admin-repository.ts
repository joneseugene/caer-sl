import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema, type Database } from "@/lib/db/client";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
};

export interface AdminRepository {
  findByEmail(email: string): Promise<AdminUser | null>;
  findById(id: string): Promise<AdminUser | null>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
}

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Admins live in the admin_users table. Add them with `npm run db:seed`. */
class PostgresAdminRepository implements AdminRepository {
  constructor(private db: Database) {}

  async findByEmail(email: string) {
    const [row] = await this.db
      .select()
      .from(schema.adminUsers)
      .where(eq(schema.adminUsers.email, email.trim().toLowerCase()))
      .limit(1);
    return row ?? null;
  }

  async findById(id: string) {
    if (!isUuid(id)) return null;
    const [row] = await this.db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, id)).limit(1);
    return row ?? null;
  }

  async updatePassword(id: string, passwordHash: string) {
    await this.db
      .update(schema.adminUsers)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(schema.adminUsers.id, id));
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
