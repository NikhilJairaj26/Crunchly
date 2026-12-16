"use client";

/**
 * Image loader that asks the image host to resize, so no image service is needed on the server.
 * Unsplash and Cloudinary both resize from URL parameters; anything else is served as-is.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const q = quality ?? 75;
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(q));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    return url.toString();
  }
  if (src.startsWith("https://res.cloudinary.com/") && src.includes("/image/upload/")) {
    return src.replace("/image/upload/", `/image/upload/f_auto,q_${q},w_${width},c_limit/`);
  }
  return src;
}
