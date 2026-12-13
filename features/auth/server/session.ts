import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { sealData, unsealData } from "iron-session";
import { getSessionSecret } from "@/lib/server/env";
import { ADMIN_SESSION_COOKIE } from "../constants";

type AdminSession = { adminId: string };

const TTL_SECONDS = 60 * 60 * 8; // one working day

export async function createAdminSession(adminId: string) {
  const sealed = await sealData({ adminId } satisfies AdminSession, {
    password: getSessionSecret(),
    ttl: TTL_SECONDS,
  });
  (await cookies()).set(ADMIN_SESSION_COOKIE, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function readAdminSession(): Promise<AdminSession | null> {
  const raw = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!raw) return null;
  // Unsealing checks the expiry against the clock, so it must run per request.
  await io();
  try {
    const data = await unsealData<Partial<AdminSession>>(raw, {
      password: getSessionSecret(),
      ttl: TTL_SECONDS,
    });
    return data.adminId ? { adminId: data.adminId } : null;
  } catch {
    return null;
  }
}

export async function deleteAdminSession() {
  (await cookies()).delete(ADMIN_SESSION_COOKIE);
}
