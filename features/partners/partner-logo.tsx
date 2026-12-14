import Image from "next/image";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";

type PartnerLogoProps = { partner: { id: string; updatedAt: Date }; className?: string };

/** The picture fits inside the size `className` gives. No alt text, because the name is always beside it. */
export function PartnerLogo({ partner, className }: PartnerLogoProps) {
  return (
    <span className={cn("relative block shrink-0", className)}>
      <Image src={routes.partnerLogo(partner.id, +partner.updatedAt)} alt="" fill unoptimized className="object-contain" />
    </span>
  );
}
