import { routes } from "@/config/routes";
import { defaults, type SectionKey, type SiteContent } from "./defaults";
import { sectionRule, pathErrors, type Field, type ItemField } from "./fields";

export type SectionDef<K extends SectionKey = SectionKey> = {
  key: K;
  title: string;
  description: string;
  /** Where it is on the public site. */
  href: string;
  fields: Field[];
  /** Rules across fields. Returns a message per field path. */
  check?: (content: SiteContent[K]) => Errors;
};

type Errors = Record<string, string>;
const none: Errors = {};

const icon: ItemField = { kind: "icon", key: "icon", label: "Icon" };
const heading = (max = 80): ItemField => ({ kind: "text", key: "heading", label: "Heading", max });
const optionalAction: ItemField[] = [
  { kind: "text", key: "actionLabel", label: "Button text", max: 40, optional: true, hint: "Leave both empty for no button." },
  { kind: "link", key: "actionHref", label: "Button link", optional: true },
];

/** Both or neither, so there is never a button to nowhere. */
function pairedAction(items: { actionLabel: string; actionHref: string }[], list: string) {
  const errors: Record<string, string> = {};
  items.forEach((item, i) => {
    if (item.actionLabel && !item.actionHref) errors[`${list}.${i}.actionHref`] = "Add where the button goes, or remove its text.";
    if (!item.actionLabel && item.actionHref) errors[`${list}.${i}.actionLabel`] = "Add the button's text, or remove its link.";
  });
  return errors;
}

const home = (anchor: string) => `${routes.home}#${anchor}`;

/** Fewer testimonials than this look thin, so the home page waits until there are enough. */
export const MIN_TESTIMONIALS = 4;

/** The parts of the website admins can reword, in the order they appear. */
export const sectionDefs: { [K in SectionKey]: SectionDef<K> } = {
  hero: {
    key: "hero",
    title: "Top of the home page",
    description: "The headline and introduction people see first.",
    href: routes.home,
    fields: [
      { kind: "text", key: "eyebrow", label: "Small line above the headline", max: 120, optional: true },
      { kind: "textarea", key: "headline", label: "Headline", max: 140 },
      {
        kind: "text",
        key: "highlight",
        label: "Words to show in yellow",
        max: 80,
        optional: true,
        hint: "Copy them exactly from the headline. Leave empty for none.",
      },
      { kind: "textarea", key: "intro", label: "Introduction", max: 320, rows: 3 },
    ],
    check: ({ headline, highlight }) =>
      highlight && !headline.includes(highlight) ? { highlight: "These words aren't in the headline. Copy them exactly." } : none,
  },
  audiences: {
    key: "audiences",
    title: "What's in it for you?",
    description:
      "At the top of the survey page: a tab for each kind of visitor. Each has its own picture, so the six tabs stay. A button linking to /survey goes down to the form.",
    href: `${routes.survey}#for-you`,
    fields: [
      heading(),
      { kind: "text", key: "intro", label: "Line under the heading", max: 160, optional: true },
      {
        kind: "list",
        key: "items",
        label: "Tabs",
        itemName: "tab",
        titleKey: "label",
        fixed: true,
        min: 6,
        max: 6,
        fields: [
          icon,
          { kind: "text", key: "label", label: "Tab name", max: 24 },
          { kind: "text", key: "title", label: "Title", max: 90 },
          { kind: "text", key: "point1", label: "First point", max: 120 },
          { kind: "text", key: "point2", label: "Second point", max: 120 },
          { kind: "text", key: "point3", label: "Third point", max: 120 },
          { kind: "text", key: "actionLabel", label: "Button text", max: 40 },
          { kind: "link", key: "actionHref", label: "Button link" },
        ],
      },
    ],
  },
  work: {
    key: "work",
    title: "What we do",
    description: "Your main programmes, then the other areas you work on.",
    href: home("work"),
    fields: [
      heading(),
      {
        kind: "list",
        key: "programmes",
        label: "Main programmes",
        hint: "Shown as large cards.",
        itemName: "programme",
        titleKey: "title",
        min: 1,
        max: 4,
        fields: [
          icon,
          { kind: "text", key: "title", label: "Title", max: 80 },
          { kind: "textarea", key: "body", label: "Description", max: 900, rows: 5 },
          ...optionalAction,
        ],
      },
      { kind: "text", key: "focusHeading", label: "Heading above the other areas", max: 80 },
      {
        kind: "list",
        key: "focusAreas",
        label: "Other areas",
        itemName: "area",
        titleKey: "title",
        min: 0,
        max: 8,
        fields: [
          icon,
          { kind: "text", key: "title", label: "Title", max: 80 },
          { kind: "textarea", key: "body", label: "Description", max: 900, rows: 5 },
        ],
      },
    ],
    check: ({ programmes }) => pairedAction(programmes, "programmes"),
  },
  ranking: {
    key: "ranking",
    title: "What makes a good university?",
    description: "At the bottom of the survey page: the ranking's pillars, their weights and your promise.",
    href: `${routes.survey}#ranking`,
    fields: [
      heading(),
      { kind: "text", key: "intro", label: "Line under the heading", max: 200, optional: true },
      { kind: "text", key: "promiseHeading", label: "Promise box heading", max: 60 },
      {
        kind: "list",
        key: "promises",
        label: "Promises",
        itemName: "promise",
        titleKey: "text",
        min: 0,
        max: 6,
        fields: [{ kind: "text", key: "text", label: "Promise", max: 140 }],
      },
      {
        kind: "list",
        key: "pillars",
        label: "Pillars",
        hint: "The weights must add up to 100.",
        itemName: "pillar",
        titleKey: "name",
        min: 1,
        max: 10,
        fields: [
          icon,
          { kind: "text", key: "name", label: "Name", max: 60 },
          { kind: "text", key: "question", label: "The question it answers", max: 140 },
          { kind: "number", key: "weight", label: "Weight (%)", min: 0, max: 100 },
        ],
      },
    ],
    check: ({ pillars }) => {
      const total = pillars.reduce((sum, p) => sum + p.weight, 0);
      return total === 100 ? none : { pillars: `The weights add up to ${total}. Make them add up to 100.` };
    },
  },
  steps: {
    key: "steps",
    title: "From your answers to the ranking",
    description: "At the bottom of the survey page, after the pillars: the steps from the survey to published results.",
    href: `${routes.survey}#how`,
    fields: [
      heading(),
      {
        kind: "list",
        key: "items",
        label: "Steps",
        itemName: "step",
        titleKey: "title",
        min: 2,
        max: 6,
        fields: [icon, { kind: "text", key: "title", label: "Title", max: 60 }, { kind: "textarea", key: "body", label: "Description", max: 200 }],
      },
    ],
  },
  events: {
    key: "events",
    title: "Past events",
    description: "The heading of the events section and page. Add the events themselves in Past events.",
    href: routes.events,
    fields: [heading(), { kind: "textarea", key: "intro", label: "Introduction", max: 240, optional: true }],
  },
  testimonials: {
    key: "testimonials",
    title: "What people say",
    description: `The heading above testimonials. Add the testimonials themselves in Testimonials; they show once ${MIN_TESTIMONIALS} are shown.`,
    href: home("testimonials"),
    fields: [heading()],
  },
  partners: {
    key: "partners",
    title: "Our partners",
    description: "The heading above partner logos. Add the partners themselves in Partners.",
    href: home("partners"),
    fields: [heading()],
  },
  faq: {
    key: "faq",
    title: "Questions people ask",
    description: "The FAQ on the home page. With no questions, the section is hidden.",
    href: home("faq"),
    fields: [
      heading(),
      { kind: "text", key: "intro", label: "Line under the heading", max: 200, optional: true },
      {
        kind: "list",
        key: "items",
        label: "Questions",
        itemName: "question",
        titleKey: "question",
        min: 0,
        max: 40,
        fields: [
          { kind: "text", key: "question", label: "Question", max: 160 },
          { kind: "textarea", key: "answer", label: "Answer", max: 1500, rows: 4 },
        ],
      },
    ],
  },
  surveyBanner: {
    key: "surveyBanner",
    title: "Survey banner",
    description: "The dark band near the bottom of the home page.",
    href: routes.home,
    fields: [
      heading(120),
      { kind: "text", key: "text", label: "Text", max: 200, optional: true },
      { kind: "text", key: "buttonLabel", label: "Button text", max: 40 },
    ],
  },
  team: {
    key: "team",
    title: "Our team",
    description: "The heading of the team on the home page. Add the people themselves in Team.",
    href: routes.team,
    fields: [heading(), { kind: "textarea", key: "intro", label: "Introduction", max: 300, optional: true }],
  },
  contactPage: {
    key: "contactPage",
    title: "Contact us",
    description: "At the end of the home page: the heading and words around the contact form.",
    href: routes.contact,
    fields: [
      heading(),
      { kind: "textarea", key: "intro", label: "Introduction", max: 300, optional: true },
      { kind: "textarea", key: "thanks", label: "Message after sending", max: 200 },
    ],
  },
  contact: {
    key: "contact",
    title: "Contact details",
    description: "Shown at the bottom of every page and beside the contact form. Messages from the contact form go to this email too.",
    href: routes.contact,
    fields: [
      { kind: "text", key: "address", label: "Address", max: 160 },
      { kind: "email", key: "email", label: "Email" },
      { kind: "text", key: "phone", label: "Phone", max: 40, hint: "Include the country code, e.g. +232 78 20 40 56." },
    ],
    check: ({ phone }) => (/\d{6,}/.test(phone.replace(/\D/g, "")) ? none : { phone: "Enter a phone number." }),
  },
};

export const sectionKeys = Object.keys(sectionDefs) as SectionKey[];

export const isSectionKey = (value: unknown): value is SectionKey => typeof value === "string" && Object.hasOwn(sectionDefs, value);

export type CheckResult<K extends SectionKey> = { ok: true; content: SiteContent[K] } | { ok: false; errors: Record<string, string> };

/** Checks a section's content against its fields and rules. */
export function checkSection<K extends SectionKey>(key: K, input: unknown): CheckResult<K> {
  const def = sectionDefs[key] as SectionDef<K>;
  const parsed = sectionRule(def.fields).safeParse(input);
  if (!parsed.success) return { ok: false, errors: pathErrors(parsed.error) };
  const content = parsed.data as SiteContent[K];
  const errors = def.check?.(content) ?? {};
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, content };
}

/** Saved content, or the starting text when nothing usable was saved. */
export function readSection<K extends SectionKey>(key: K, saved: unknown): SiteContent[K] {
  if (saved === undefined) return defaults[key];
  const result = checkSection(key, saved);
  return result.ok ? result.content : defaults[key];
}

/** "tel:" link for a phone number as people write it. */
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
