import "server-only";
import { and, asc, count, eq, ilike, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import { requireAdmin } from "@/features/auth/server";
import { contactTopics } from "@/features/contact/contact-schema";
import { getDb, schema } from "@/lib/db/client";
import { clampPage, readOptions, type ListParams, type Page, type RawParams } from "@/lib/list-params";
import { requireDb } from "../../questionnaire/server/change-section";

const { contactMessages: messages } = schema;

export const messageSorts = ["received"] as const;
export const messageStatuses = ["new", "read"] as const;

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  organisation: string | null;
  topic: string;
  message: string;
  readAt: Date | null;
  createdAt: Date;
};

/** One page of messages: searched, filtered, sorted and cut by the database. */
export async function listMessages(list: ListParams<(typeof messageSorts)[number]>, raw: RawParams): Promise<Page<MessageRow>> {
  await requireAdmin();
  const db = getDb();
  if (!db) return { rows: [], total: 0, page: 1, pageSize: list.pageSize };
  const pattern = list.search && `%${list.search.replace(/[\\%_]/g, "\\$&")}%`;
  const statuses = readOptions(raw, "status", messageStatuses);
  const topics = readOptions(
    raw,
    "topic",
    contactTopics.map((t) => t.value),
  );
  const where = and(
    statuses.length === 1 ? (statuses[0] === "new" ? isNull(messages.readAt) : isNotNull(messages.readAt)) : undefined,
    topics.length ? inArray(messages.topic, topics) : undefined,
    pattern
      ? or(
          ilike(messages.name, pattern),
          ilike(messages.email, pattern),
          ilike(messages.organisation, pattern),
          ilike(messages.message, pattern),
        )
      : undefined,
  );
  const [{ n }] = await db.select({ n: count() }).from(messages).where(where);
  const total = Number(n);
  const page = clampPage(list.page, total, list.pageSize);
  const rows = await db
    .select({
      id: messages.id,
      name: messages.name,
      email: messages.email,
      organisation: messages.organisation,
      topic: messages.topic,
      message: messages.message,
      readAt: messages.readAt,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(where)
    .orderBy(sql`${messages.createdAt} ${sql.raw(list.direction)}`, asc(messages.id))
    .limit(list.pageSize)
    .offset((page - 1) * list.pageSize);
  return { rows, total, page, pageSize: list.pageSize };
}

export async function countNewMessages(): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  const [{ n }] = await db.select({ n: count() }).from(messages).where(isNull(messages.readAt));
  return Number(n);
}

/** Opening a message marks it read; an admin can mark it new again. */
export async function setMessageRead(id: string, read: boolean) {
  await requireDb()
    .update(messages)
    .set({ readAt: read ? sql`coalesce(${messages.readAt}, now())` : null })
    .where(eq(messages.id, id));
}

export async function deleteMessage(id: string) {
  await requireDb().delete(messages).where(eq(messages.id, id));
}
