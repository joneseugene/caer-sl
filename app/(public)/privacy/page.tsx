import type { Metadata } from "next";
import { legalTitles } from "@/features/legal/documents";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata: Metadata = { title: legalTitles.privacy };

export default function PrivacyPage() {
  return <LegalPage kind="privacy" />;
}
