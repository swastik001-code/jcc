export interface FrameSequenceConfig {
  /** Total number of frames in the sequence. */
  totalFrames: number;
  /** Public directory containing the frame files. */
  path: string;
  /** Frame file extension, including the leading dot. */
  extension: string;
  /** Number of digits used by the file names. */
  filenameDigits: number;
  /** First frame number in the sequence. */
  startFrame: number;
  /** Number of frames kept immediately around the render target. */
  renderWindow: number;
  /** Number of frames prefetched ahead of the render target. */
  prefetchWindow: number;
  /** Maximum number of cached frames on the selected quality tier. */
  cacheLimit: number;
}

export const JCC_FRAME_SEQUENCE: FrameSequenceConfig = {
  totalFrames: 240,
  path: '/frames/',
  extension: '.webp',
  filenameDigits: 4,
  startFrame: 1,
  renderWindow: 20,
  prefetchWindow: 20,
  cacheLimit: 64,
};

export function framePath(index: number, config: FrameSequenceConfig = JCC_FRAME_SEQUENCE) {
  const frameNumber = String(config.startFrame + index).padStart(config.filenameDigits, '0');
  return `${config.path}${frameNumber}${config.extension}`;
}

export function frameIndexFromProgress(progress: number, totalFrames: number) {
  return Math.min(totalFrames - 1, Math.max(0, progress * (totalFrames - 1)));
}

export function clampFrameIndex(index: number, totalFrames: number) {
  return Math.max(0, Math.min(totalFrames - 1, index));
}
