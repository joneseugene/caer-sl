import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db/client";
import { memoryStore } from "@/lib/server/memory-store";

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

/** Where a password set through "reset password" is kept. */
interface PasswordStore {
  get(adminId: string): Promise<string | undefined>;
  set(adminId: string, hash: string): Promise<void>;
}

const memoryPasswords = (): PasswordStore => {
  const map = memoryStore<Map<string, string>>("admin-password-overrides", () => new Map());
  return { get: async (id) => map.get(id), set: async (id, hash) => void map.set(id, hash) };
};

const databasePasswords = (db: NonNullable<ReturnType<typeof getDb>>): PasswordStore => ({
  async get(adminId) {
    const [row] = await db
      .select({ hash: schema.adminCredentials.passwordHash })
      .from(schema.adminCredentials)
      .where(eq(schema.adminCredentials.adminId, adminId))
      .limit(1);
    return row?.hash;
  },
  async set(adminId, passwordHash) {
    await db
      .insert(schema.adminCredentials)
      .values({ adminId, passwordHash })
      .onConflictDoUpdate({ target: schema.adminCredentials.adminId, set: { passwordHash, updatedAt: new Date() } });
  },
});

/**
 * The one admin account. Email and name come from ADMIN_EMAIL and ADMIN_NAME;
 * the password from ADMIN_PASSWORD_HASH until it is reset, after which the new
 * hash is stored in the database (or memory without one).
 */
class EnvAdminRepository implements AdminRepository {
  private passwords(): PasswordStore {
    const db = getDb();
    return db ? databasePasswords(db) : memoryPasswords();
  }

  private async admin(): Promise<AdminUser | null> {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envHash = process.env.ADMIN_PASSWORD_HASH;
    if (!email || !envHash) return null;
    const id = "admin";
    return {
      id,
      email,
      name: process.env.ADMIN_NAME ?? "Administrator",
      passwordHash: (await this.passwords().get(id)) ?? envHash,
    };
  }

  async findByEmail(email: string) {
    const admin = await this.admin();
    return admin && admin.email === email.trim().toLowerCase() ? admin : null;
  }

  async findById(id: string) {
    const admin = await this.admin();
    return admin && admin.id === id ? admin : null;
  }

  async updatePassword(id: string, passwordHash: string) {
    await this.passwords().set(id, passwordHash);
  }
}

export const adminRepository: AdminRepository = new EnvAdminRepository();
