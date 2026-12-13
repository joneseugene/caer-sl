import type { IconName } from "@/components/ui";

/** Home page copy that is data rather than layout. */
export const services: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "chart",
    title: "National University Ranking",
    body: "An annual, fair comparison of universities, built in Sierra Leone for Sierra Leone.",
  },
  {
    icon: "briefcase",
    title: "Graduate employment data",
    body: "Tracking where graduates work 6 and 12 months after they finish.",
  },
  {
    icon: "search",
    title: "Research and quality",
    body: "Policy research and quality assurance support for the tertiary sector.",
  },
];

/** SL-NURF pillars and weights, from the ranking framework. */
export const pillars = [
  { name: "Teaching", weight: 25 },
  { name: "Research", weight: 20 },
  { name: "National and community impact", weight: 20 },
  { name: "Governance and infrastructure", weight: 15 },
  { name: "Access and equity", weight: 10 },
  { name: "Internationalisation", weight: 10 },
] as const;

export const principles = ["Fair", "Transparent", "Nationally relevant"] as const;
