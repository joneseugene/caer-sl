import type { IconName } from "@/components/ui";
import { routes } from "@/config/routes";

/**
 * Home page copy that is data rather than layout, from the national ranking
 * framework (SL-NURF). Say "will" for what depends on the first ranking.
 */

export const audienceIds = ["student", "parent", "graduate", "employer", "university", "government"] as const;
export type AudienceId = (typeof audienceIds)[number];

type Audience = {
  id: AudienceId;
  icon: IconName;
  label: string;
  title: string;
  points: readonly [string, string, string];
  action: { label: string; href: string };
};

const takeSurvey = (label: string) => ({ label, href: routes.survey });

export const audiences: readonly Audience[] = [
  {
    id: "student",
    icon: "book",
    label: "Student",
    title: "Choose your university with facts, not rumours",
    points: ["You'll see universities side by side", "You'll know where teaching is strong", "You'll see where graduates find work"],
    action: { label: "What we measure", href: "#ranking" },
  },
  {
    id: "parent",
    icon: "family",
    label: "Parent",
    title: "Help your child make the right choice",
    points: ["You'll get clear results, with no jargon", "You'll see where students finish their studies", "You'll see who supports rural and disadvantaged students"],
    action: takeSurvey("Share your view"),
  },
  {
    id: "graduate",
    icon: "graduate",
    label: "Graduate",
    title: "Your story can open doors for others",
    points: ["Tell us how work has been since you finished", "Help show which universities lead to jobs", "We report your answers without your name"],
    action: takeSurvey("Tell your story"),
  },
  {
    id: "employer",
    icon: "briefcase",
    label: "Employer",
    title: "Know what a degree really tells you",
    points: ["You'll recruit with more confidence", "Tell universities which skills you need", "Rate how ready graduates are for work"],
    action: takeSurvey("Have your say"),
  },
  {
    id: "university",
    icon: "university",
    label: "University",
    title: "See where you stand, and how to improve",
    points: ["You'll get a private scorecard of your own", "You'll be compared with institutions like yours", "You'll know the rules before scoring starts"],
    action: takeSurvey("Send your figures"),
  },
  {
    id: "government",
    icon: "government",
    label: "Policymaker",
    title: "Put resources where they work best",
    points: ["You'll have one clear picture of the whole sector", "You'll have figures that were independently checked", "You'll follow progress year by year"],
    action: { label: "Talk to us", href: "#contact" },
  },
];

export const services: { icon: IconName; title: string; body: string }[] = [
  { icon: "award", title: "We rank universities", body: "One fair comparison a year, made in Sierra Leone for Sierra Leone." },
  { icon: "trendUp", title: "We follow graduates", body: "Are they in work 6 months after finishing? And after 12?" },
  { icon: "search", title: "We do the research", body: "Solid evidence about higher education that you can rely on." },
  { icon: "shield", title: "We support quality", body: "We help universities see what to fix and what to keep doing." },
];

/** SL-NURF pillars and weights, each as the question it answers. */
export const pillars: { icon: IconName; name: string; question: string; weight: number }[] = [
  { icon: "book", name: "Teaching", question: "Are lecturers qualified, and do students finish?", weight: 25 },
  { icon: "bulb", name: "Research", question: "Does it create new knowledge and ideas?", weight: 20 },
  { icon: "briefcase", name: "Jobs and community", question: "Do graduates find work and help the country?", weight: 20 },
  { icon: "university", name: "Management and facilities", question: "Is it well run, with good labs and libraries?", weight: 15 },
  { icon: "family", name: "Fair access", question: "Is everyone welcome and supported?", weight: 10 },
  { icon: "globe", name: "Global links", question: "Does it work with universities abroad?", weight: 10 },
];

export const promises = [
  "You can read the rules before scoring starts",
  "Universities are compared with others like them",
  "Figures are checked before results come out",
] as const;

export const steps: { icon: IconName; title: string; body: string }[] = [
  { icon: "clipboard", title: "You tell us", body: "Universities, graduates and employers share their facts." },
  { icon: "shield", title: "We check", body: "A sample from every university is independently audited." },
  { icon: "chart", title: "We score", body: "Every measure gets a mark from 0 to 100." },
  { icon: "award", title: "Everyone sees", body: "Results go public. Each university also gets its own scorecard." },
];
