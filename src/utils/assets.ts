/**
 * Asset loading utilities for the JCC website.
 */

/** Preload a single image and return a promise */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/** Preload multiple images with progress callback */
export async function loadImages(
  sources: string[],
  onProgress?: (loaded: number, total: number) => void
): Promise<HTMLImageElement[]> {
  const total = sources.length;
  let loaded = 0;
  const images: HTMLImageElement[] = [];

  await Promise.all(
    sources.map(async (src) => {
      const img = await loadImage(src);
      loaded++;
      images.push(img);
      onProgress?.(loaded, total);
    })
  );

  return images;
}

/** Preload a video source */
export function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.oncanplaythrough = () => resolve(video);
    video.onerror = () => reject(new Error(`Failed to load video: ${src}`));
    video.src = src;
  });
}

/** Check if an image URL is valid */
export function isImageValid(src: string): Promise<boolean> {
  return loadImage(src)
    .then(() => true)
    .catch(() => false);
}
