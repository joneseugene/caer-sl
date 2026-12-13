import "server-only";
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

/**
 * The one admin account, read from environment variables:
 * ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD_HASH (make one with
 * `npm run hash-password`). A password reset is kept in memory until the
 * server restarts; a database version of this class will make it permanent.
 */
class EnvAdminRepository implements AdminRepository {
  private overrides = memoryStore<Map<string, string>>("admin-password-overrides", () => new Map());

  private admin(): AdminUser | null {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const hash = process.env.ADMIN_PASSWORD_HASH;
    if (!email || !hash) return null;
    const id = "admin";
    return {
      id,
      email,
      name: process.env.ADMIN_NAME ?? "Administrator",
      passwordHash: this.overrides.get(id) ?? hash,
    };
  }

  async findByEmail(email: string) {
    const admin = this.admin();
    return admin && admin.email === email.trim().toLowerCase() ? admin : null;
  }

  async findById(id: string) {
    const admin = this.admin();
    return admin && admin.id === id ? admin : null;
  }

  async updatePassword(id: string, passwordHash: string) {
    this.overrides.set(id, passwordHash);
  }
}

export const adminRepository: AdminRepository = new EnvAdminRepository();
