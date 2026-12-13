import { routes } from "@/config/routes";
import { ButtonLink, Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-20 text-center">
      <Logo />
      <h1 className="font-serif text-4xl font-semibold">Page not found</h1>
      <p className="text-muted">The page you are looking for does not exist or has moved.</p>
      <ButtonLink href={routes.home}>Go to the home page</ButtonLink>
    </div>
  );
}
