import Link from "next/link";
import { routes } from "@/config/routes";
import { legalTitles, type LegalVersion } from "./documents";
import { listCurrentVersions } from "./server/legal";

/** Footer links to the documents that are published. */
export async function LegalLinks({ className }: { className?: string }) {
  let versions: LegalVersion[];
  try {
    versions = await listCurrentVersions();
  } catch (error) {
    // The rest of the page still works when the database doesn't.
    console.error(error);
    return null;
  }
  return versions.map(({ kind }) => (
    <Link key={kind} href={routes.legal[kind]} className={className}>
      {legalTitles[kind]}
    </Link>
  ));
}
