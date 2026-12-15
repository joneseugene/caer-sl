"use server";

import { headers } from "next/headers";
import { hit } from "@/features/auth/server/rate-limit";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { getDb, schema } from "@/lib/db/client";
import { readForm, toFieldErrors, type FormState } from "@/lib/form";
import { getAppUrl } from "@/lib/server/env";
import { mailer } from "@/lib/server/mailer";
import { routes } from "@/config/routes";
import { contactFields, contactSchema, topicLabel, type ContactField } from "../contact-schema";

const ONE_HOUR = 60 * 60 * 1000;
/** Messages one connection can send an hour. */
const LIMIT = 5;

/** The visitor's address, as the hosting's proxy reports it. */
async function visitorKey() {
  const list = await headers();
  return list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip") || "unknown";
}

/** Saves a message from the contact form and tells the team by email. */
export async function sendContactMessage(_prev: FormState<ContactField>, formData: FormData): Promise<FormState<ContactField>> {
  const values = readForm(formData, contactFields);
  // A field people can't see. Bots fill it in; pretend it worked, and keep nothing.
  if (String(formData.get("website") ?? "")) return { status: "success" };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };

  if (!hit(`contact:${await visitorKey()}`, LIMIT, ONE_HOUR)) {
    return { status: "error", message: "You've sent several messages already. Try again in an hour, or email us.", values };
  }

  const db = getDb();
  if (!db) return { status: "error", message: "Messages can't be sent right now. Please email us instead.", values };
  const message = parsed.data;
  await db.insert(schema.contactMessages).values(message);

  try {
    const { email } = await getSiteContent("contact");
    await mailer.send({
      to: email,
      subject: `Website message: ${topicLabel(message.topic)}`,
      text: [
        `${message.name} <${message.email}>${message.organisation ? `, ${message.organisation}` : ""} wrote:`,
        "",
        message.message,
        "",
        `Reply to them by email, or see every message at ${getAppUrl()}${routes.admin.messages}`,
      ].join("\n"),
    });
  } catch (error) {
    // The message is saved, so admins still see it.
    console.error(error);
  }
  return { status: "success" };
}
