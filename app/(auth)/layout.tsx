import Link from "next/link";
import { PoweredBy } from "@/components/layout/powered-by";
import { routes } from "@/config/routes";
import { Logo } from "@/components/ui";

/** Sign-in pages for the admin. The public never needs an account. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col items-center gap-8 bg-surface px-6 py-14">
      <Logo />
      {children}
      <Link href={routes.home} className="text-sm text-muted hover:text-navy">
        Back to the CAER-SL website
      </Link>
      <footer className="mt-auto text-sm text-muted">
        <PoweredBy linkClassName="text-blue" />
      </footer>
    </div>
  );
}
