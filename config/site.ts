/**
 * Organisation-wide facts. Edit here and every page picks them up.
 */
export const siteConfig = {
  name: "CAER-SL",
  fullName: "Centre for Academic Excellence and Research, Sierra Leone",
  description:
    "CAER-SL measures what matters in higher education, so students, universities and employers in Sierra Leone can make better choices.",
  contact: {
    address: "14 Pultney Street, Freetown, Sierra Leone",
    email: "info.caersl@gmail.com",
    phone: "+232 78 20 40 56",
    phoneHref: "tel:+23278204056",
  },
  /** Credited in every footer. */
  poweredBy: { name: "TrustPin", url: "https://www.trust-pin.com" },
  survey: {
    name: "Graduate Employment Survey",
    fullName: "Annual National University Ranking and Graduate Employment Survey",
    cycle: "2026/27",
    minutes: 20,
  },
} as const;
