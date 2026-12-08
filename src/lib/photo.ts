/** Shrink a camera photo on the phone before saving: ~4 MB becomes ~40 KB. */
export async function shrinkPhoto(f: File, max = 640): Promise<string> {
  const img = await createImageBitmap(f);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.7);
}

/** Small square version of a bundled photo, for avatars, circles and list rows (~6 KB vs ~40 KB). */
export function thumb(src: string) {
  return src.startsWith("/photos/") && !src.startsWith("/photos/sm/") ? src.replace("/photos/", "/photos/sm/") : src;
}
