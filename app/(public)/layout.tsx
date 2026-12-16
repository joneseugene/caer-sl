import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** Public pages: anyone can view them, no account needed. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    // "contents" keeps the body's column layout; the class only sets the public type styles.
    <div className="public-site contents">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
