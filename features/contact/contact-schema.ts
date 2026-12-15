import { z } from "zod";
import { emailField } from "@/lib/validation";

/** What a message is about, so the right person picks it up. */
export const contactTopics = [
  { value: "general", label: "A general question" },
  { value: "survey", label: "The survey" },
  { value: "ranking", label: "The university ranking" },
  { value: "research", label: "Our research" },
  { value: "partnership", label: "Working with us" },
  { value: "media", label: "Media and press" },
] as const;

export type ContactTopic = (typeof contactTopics)[number]["value"];

export const topicLabel = (value: string) => contactTopics.find((t) => t.value === value)?.label ?? value;

export const contactFields = ["name", "email", "organisation", "topic", "message"] as const;
export type ContactField = (typeof contactFields)[number];

export const MAX_MESSAGE_CHARS = 3000;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Keep this under 120 characters."),
  email: emailField,
  organisation: z
    .string()
    .trim()
    .max(160, "Keep this under 160 characters.")
    .transform((v) => v || null),
  topic: z.enum(
    contactTopics.map((t) => t.value),
    "Choose what your message is about.",
  ),
  message: z
    .string()
    .trim()
    .min(10, "Write a little more, so we can help.")
    .max(MAX_MESSAGE_CHARS, `Keep your message under ${MAX_MESSAGE_CHARS} characters.`),
});

export type ContactInput = z.infer<typeof contactSchema>;
