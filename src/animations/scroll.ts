export { JCC_FRAME_SEQUENCE, framePath, frameIndexFromProgress, clampFrameIndex } from './frameConfig';
export type { FrameSequenceConfig } from './frameConfig';
import { framePath, type FrameSequenceConfig } from './frameConfig';

/**
 * Generates an array of frame paths from a config.
 * Example output: ['/frames/frame_0001.webp', '/frames/frame_0002.webp', ...]
 */
export function generateFramePaths(config: FrameSequenceConfig): string[] {
  const paths: string[] = [];
  for (let i = 0; i < config.totalFrames; i += 1) {
    paths.push(framePath(i, config));
  }
  return paths;
}

/**
 * Preloads a batch of images, returning a promise that resolves
 * when all images are loaded.
 */
export function preloadImages(paths: string[]): Promise<HTMLImageElement[]> {
  return Promise.all(
    paths.map(
      (src) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        })
    )
  );
}

/**
 * Progressive image preloader — loads images in chunks
 * to avoid blocking the main thread.
 */
export async function preloadImagesProgressive(
  paths: string[],
  chunkSize: number = 10,
  onProgress?: (loaded: number, total: number) => void
): Promise<HTMLImageElement[]> {
  const images: HTMLImageElement[] = [];
  const total = paths.length;

  for (let i = 0; i < total; i += chunkSize) {
    const chunk = paths.slice(i, i + chunkSize);
    const loaded = await preloadImages(chunk);
    images.push(...loaded);
    onProgress?.(images.length, total);
  }

  return images;
}

/**
 * Maps a scroll progress (0-1) to a frame index.
 */
export function scrollToFrameIndex(
  scrollProgress: number,
  totalFrames: number
): number {
  return Math.min(
    Math.floor(scrollProgress * totalFrames),
    totalFrames - 1
  );
}

/**
 * Default frame sequence config for the JCC project.
 * Ready for when frames are added to public/frames/
 */
export const DEFAULT_FRAME_CONFIG: FrameSequenceConfig = {
  path: '/frames/',
  extension: '.webp',
  totalFrames: 240,
  filenameDigits: 4,
  startFrame: 1,
  renderWindow: 20,
  prefetchWindow: 20,
  cacheLimit: 64,
};
