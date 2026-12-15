import Image from "next/image";
import { cn } from "@/lib/cn";

type PersonPhotoProps = {
  name: string;
  /** The photo's address, or null for the person's initials. */
  src: string | null;
  className?: string;
};

/** A round photo, filling the size `className` gives. No alt text, because the name is always beside it. */
export function PersonPhoto({ name, src, className }: PersonPhotoProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span className={cn("relative block shrink-0 overflow-hidden rounded-full bg-navy", className)}>
      {src ? (
        <Image src={src} alt="" fill unoptimized className="object-cover" />
      ) : (
        <span aria-hidden="true" className="flex size-full items-center justify-center font-semibold text-yellow">
          {initials}
        </span>
      )}
    </span>
  );
}
