import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { sealData, unsealData } from "iron-session";
import { listCurrentVersions } from "@/features/legal/server/legal";
import { getSessionSecret } from "@/lib/server/env";

/**
 * Remembers who started which section, between the landing page and the
 * final submit. The email is only here, in the person's own sealed cookie, so a
 * contact question can start filled in. Responses hold its hash, and the address
 * itself only if the person leaves it in that question.
 */
type RespondentSession = {
  emailHash: string;
  section: string;
  /** Missing in sessions from before it was kept. */
  email?: string;
  /** The record of what they agreed to. Missing when nothing was published to agree to. */
  agreementId?: string;
};

const COOKIE = "caer_respondent";
const TTL_SECONDS = 60 * 60 * 6;

export async function startRespondentSession(data: RespondentSession) {
  const sealed = await sealData(data, { password: getSessionSecret(), ttl: TTL_SECONDS });
  (await cookies()).set(COOKIE, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/survey",
    maxAge: TTL_SECONDS,
  });
}

export async function getRespondentSession(): Promise<RespondentSession | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  // Unsealing checks the expiry against the clock, so it must run per request.
  await io();
  try {
    const data = await unsealData<Partial<RespondentSession>>(raw, {
      password: getSessionSecret(),
      ttl: TTL_SECONDS,
    });
    return data.emailHash && data.section ? (data as RespondentSession) : null;
  } catch {
    return null;
  }
}

/** True for someone who began without agreeing, now that there is something to agree to. */
export async function mustAgreeFirst(session: RespondentSession) {
  return !session.agreementId && (await listCurrentVersions()).length > 0;
}

export async function endRespondentSession() {
  (await cookies()).delete({ name: COOKIE, path: "/survey" });
}
