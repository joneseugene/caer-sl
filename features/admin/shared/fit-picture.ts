import { checkLogo, logoTypes, MAX_LOGO_BYTES } from "../partners/partner-schema";

/** How big a picture should be, in pixels along its longest side. */
export type PictureFit = {
  /** Bigger pictures are scaled down to this, in the browser, before they are sent. */
  maxSide: number;
  /** Smaller ones are still taken, with a note that they may look blurry. */
  minSide: number;
};

/** Shown at most 160 px wide, so this is sharp on high-density screens with room to spare. */
export const personPhotoFit: PictureFit = { maxSide: 1000, minSide: 400 };
/** Shown up to about 880 px wide on the event's page. */
export const eventPictureFit: PictureFit = { maxSide: 2000, minSide: 1000 };

/** What the browser will open; what is sent is always under MAX_LOGO_BYTES. */
const MAX_SOURCE_BYTES = 25 * 1024 * 1024;

export type FittedPicture = { file: File; notice?: string } | { problem: string };

/**
 * Makes a chosen picture ready to send: a phone photo of several megabytes is
 * scaled down smoothly (and turned the right way up), instead of the admin
 * shrinking it by hand and losing detail. Small pictures are kept as they are.
 */
export async function fitPicture(file: File, fit: PictureFit): Promise<FittedPicture> {
  if (!logoTypes.some((type) => type === file.type)) return { problem: "Use a PNG, JPG or WebP picture." };
  if (file.size > MAX_SOURCE_BYTES) return { problem: "Use a picture under 25 MB." };

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { problem: "This picture can't be opened. Try another one." };
  }
  const longest = Math.max(bitmap.width, bitmap.height);
  const notice =
    longest < fit.minSide
      ? `This picture is small (${bitmap.width} × ${bitmap.height} px), so it may look blurry. One at least ${fit.minSide} px across looks sharper.`
      : undefined;

  try {
    if (longest <= fit.maxSide && !checkLogo(file)) return { file, notice };

    const scale = Math.min(1, fit.maxSide / longest);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return { problem: "This picture can't be resized here. Use one under 2 MB." };
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    // A transparent PNG would turn black as a JPG.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.92, 0.85, 0.75]) {
      const blob = (await toBlob(canvas, "image/webp", quality)) ?? (await toBlob(canvas, "image/jpeg", quality));
      // Browsers that can't make WebP quietly give a PNG instead.
      const usable = blob && blob.type !== "image/png" ? blob : await toBlob(canvas, "image/jpeg", quality);
      if (usable && usable.size <= MAX_LOGO_BYTES) {
        const extension = usable.type === "image/webp" ? "webp" : "jpg";
        const name = `${file.name.replace(/\.[^.]+$/, "") || "picture"}.${extension}`;
        return { file: new File([usable], name, { type: usable.type }), notice };
      }
    }
    return { problem: "This picture is too detailed to send. Try another one." };
  } finally {
    bitmap.close();
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}
