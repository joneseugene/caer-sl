/**
 * Organisation-wide facts. Edit here and every page picks them up.
 */
export const siteConfig = {
  name: "CAER-SL",
  fullName: "Centre for Academic Excellence and Research, Sierra Leone",
  description:
    "CAER-SL ranks universities, tracks graduate employment and researches rights, climate and access to education, so learners, institutions and policymakers in Sierra Leone can make better choices.",
  contact: {
    address: "14 Pultney Street, Freetown, Sierra Leone",
    email: "info.caersl@gmail.com",
    phone: "+232 78 20 40 56",
    phoneHref: "tel:+23278204056",
  },
  /** Credited in every footer. */
  poweredBy: { name: "TrustPin", url: "https://www.trust-pin.com" },
} as const;
