/** The documents people agree to before they begin a survey. */
export const legalKinds = ["terms", "privacy"] as const;
export type LegalKind = (typeof legalKinds)[number];

export const isLegalKind = (value: unknown): value is LegalKind => legalKinds.includes(value as LegalKind);

export const legalTitles: Record<LegalKind, string> = {
  terms: "Terms & Conditions",
  privacy: "Privacy Policy",
};

/** A published version, without its text. */
export type LegalVersion = { id: string; kind: LegalKind; version: number; publishedAt: Date };

/** What a person agreed to, and when. A document that wasn't published yet is missing. */
export type Agreement = { agreedAt: Date; versions: Partial<Record<LegalKind, number>> };

/** Names exactly what the start page showed, so agreeing to an older version is noticed. */
export const agreementKey = (versions: readonly Pick<LegalVersion, "id">[]) => versions.map((v) => v.id).join(",");
