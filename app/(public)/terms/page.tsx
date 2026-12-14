import type { Metadata } from "next";
import { legalTitles } from "@/features/legal/documents";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata: Metadata = { title: legalTitles.terms };

export default function TermsPage() {
  return <LegalPage kind="terms" />;
}
