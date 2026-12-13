import type { IconName } from "@/components/ui";

/**
 * The six respondent sections of the questionnaire.
 * The landing page, routes and admin reports all read from this list.
 */
export type SurveySection = {
  letter: "A" | "B" | "C" | "D" | "E" | "F";
  slug: string;
  title: string;
  icon: IconName;
  /** First-person label on the "Who are you?" tile. */
  choice: string;
  examples: string;
  greeting: string;
  why: string;
  haveReady: string;
  privacy: string;
};

const institutionPrivacy = "Figures may be verified. Nothing is published by name.";
const personalPrivacy = "Your answers are anonymous and reported only in coded form.";

export const surveySections = [
  {
    letter: "A",
    slug: "university-administrators",
    title: "University Administrators",
    icon: "university",
    choice: "I run or manage a university",
    examples: "Vice Chancellor, Registrar, Dean, QA",
    greeting: "Welcome, university leader",
    why: "Your institution's figures feed the ranking indicators directly.",
    haveReady: "Enrolment and graduate tracer records.",
    privacy: "Figures count towards the ranking and may be verified.",
  },
  {
    letter: "B",
    slug: "private-employers",
    title: "Private Employers",
    icon: "briefcase",
    choice: "I hire graduates in business",
    examples: "Owner, MD, HR or recruitment",
    greeting: "Welcome, employer",
    why: "You see first-hand how ready graduates are for work.",
    haveReady: "Staff numbers and recent hires.",
    privacy: institutionPrivacy,
  },
  {
    letter: "C",
    slug: "graduates",
    title: "Graduates",
    icon: "graduate",
    choice: "I'm a graduate",
    examples: "HND, degree or higher from a Sierra Leone university",
    greeting: "Welcome, graduate",
    why: "Your path after university shows what your degree really leads to.",
    haveReady: "Nothing. Just your own experience.",
    privacy: personalPrivacy,
  },
  {
    letter: "D",
    slug: "government-employers",
    title: "Government Employers",
    icon: "government",
    choice: "I hire for government",
    examples: "Ministry, agency, commission or council",
    greeting: "Welcome, public sector employer",
    why: "Your answers help plan public recruitment and training.",
    haveReady: "Staffing and recruitment figures.",
    privacy: institutionPrivacy,
  },
  {
    letter: "E",
    slug: "families",
    title: "Parents, Guardians and Family",
    icon: "family",
    choice: "I support a graduate",
    examples: "Parent, guardian, family or sponsor",
    greeting: "Welcome, parent or guardian",
    why: "You see what university costs and what it gives back.",
    haveReady: "Nothing. Just your own view.",
    privacy: personalPrivacy,
  },
  {
    letter: "F",
    slug: "professional-bodies",
    title: "Professional Bodies and Industry Associations",
    icon: "award",
    choice: "I lead a professional body",
    examples: "Registrar, Secretary General, Executive Director",
    greeting: "Welcome, professional body",
    why: "You know how prepared new graduates are for your field.",
    haveReady: "Membership and licensing figures.",
    privacy: institutionPrivacy,
  },
] as const satisfies readonly SurveySection[];

export type SectionSlug = (typeof surveySections)[number]["slug"];

export const sectionSlugs = surveySections.map((s) => s.slug) as [SectionSlug, ...SectionSlug[]];

export type KnownSection = (typeof surveySections)[number];

export function getSection(slug: string): KnownSection | undefined {
  return surveySections.find((s) => s.slug === slug);
}

export const consentStatement =
  "Taking part is voluntary and you may skip any question you prefer not to answer. Answers from respondents, meaning graduates and citizens, will be reported only in coded form and the principle of anonymity will be applied. Answers from institutions and organisations will be used to calculate ranking indicators, and some figures may be checked against supporting records. CAER-SL will use the information for the National Graduate Employment Survey and National University Ranking and related research only.";
