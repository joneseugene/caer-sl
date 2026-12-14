import { z } from "zod";

/** next.config.ts allows requests a little bigger than this. */
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
export const logoTypes = ["image/png", "image/jpeg", "image/webp"] as const;
export type LogoType = (typeof logoTypes)[number];

/** Also checked in the browser, so a wrong file is caught before it is sent. */
export function checkLogo(file: { size: number; type: string }): string | null {
  if (!logoTypes.some((type) => type === file.type)) return "Use a PNG, JPG or WebP picture.";
  if (file.size > MAX_LOGO_BYTES) return "Use a picture under 2 MB.";
  return null;
}

const webAddress = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });

export const partnerSchema = z.object({
  name: z.string().trim().min(1, "Enter the partner's name.").max(120, "Keep this under 120 characters."),
  /** People often leave out the https:// part. */
  url: z
    .string()
    .trim()
    .max(500, "Keep this under 500 characters.")
    .transform((v) => (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? `https://${v}` : v))
    .refine((v) => !v || webAddress.safeParse(v).success, "Enter a web address, like www.example.org.")
    .transform((v) => v || null),
});

export type PartnerInput = z.infer<typeof partnerSchema>;
