import { clampFrameIndex, frameIndexFromProgress, framePath, type FrameSequenceConfig } from './frameConfig';

export interface FramePair {
  first: HTMLImageElement | null;
  second: HTMLImageElement | null;
  mix: number;
  frame: number;
}

export interface FrameManagerStats {
  cacheSize: number;
  queued: number;
  loaded: number;
  cacheHits: number;
  cacheMisses: number;
  averageLoadMs: number;
  droppedFrames: number;
}

interface FrameSequenceManagerOptions {
  mobile?: boolean;
  onLoad?: (stats: FrameManagerStats) => void;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load frame: ${src}`));
    image.src = src;
  });
}

export class FrameSequenceManager {
  private readonly config: FrameSequenceConfig;
  private readonly mobile: boolean;
  private readonly onLoad?: (stats: FrameManagerStats) => void;
  private readonly cache = new Map<number, HTMLImageElement>();
  private readonly pending = new Map<number, Promise<HTMLImageElement | null>>();
  private readonly queue: number[] = [];
  private readonly stats = { loaded: 0, cacheHits: 0, cacheMisses: 0, averageLoadMs: 0, droppedFrames: 0 };
  private targetFrame = 0;
  private currentFrame = 0;
  private lastFrame = -1;
  private activeLoads = 0;
  private destroyed = false;

  constructor(config: FrameSequenceConfig, options: FrameSequenceManagerOptions = {}) {
    this.config = config;
    this.mobile = Boolean(options.mobile);
    this.onLoad = options.onLoad;
  }

  setProgress(progress: number) {
    this.targetFrame = frameIndexFromProgress(progress, this.config.totalFrames);
    this.maintainWindow(Math.round(this.targetFrame));
  }

  tick(deltaSeconds: number) {
    const smoothing = 1 - Math.exp(-Math.min(0.12, deltaSeconds) * (this.mobile ? 12 : 16));
    this.currentFrame += (this.targetFrame - this.currentFrame) * smoothing;
    if (Math.abs(this.targetFrame - this.currentFrame) > 0.6) this.stats.droppedFrames += 1;
    return this.getFramePair();
  }

  getFramePair(): FramePair {
    const firstIndex = clampFrameIndex(Math.floor(this.currentFrame), this.config.totalFrames);
    const secondIndex = clampFrameIndex(firstIndex + 1, this.config.totalFrames);
    const first = this.cache.get(firstIndex) ?? null;
    const second = this.cache.get(secondIndex) ?? null;
    if (!first && !second && this.lastFrame !== firstIndex) this.stats.droppedFrames += 1;
    this.lastFrame = firstIndex;
    return { first, second, mix: this.currentFrame - firstIndex, frame: this.currentFrame };
  }

  preload(index: number) {
    const safeIndex = clampFrameIndex(index, this.config.totalFrames);
    if (this.cache.has(safeIndex) || this.pending.has(safeIndex) || this.destroyed) return;
    if (!this.queue.includes(safeIndex)) this.queue.push(safeIndex);
    this.queue.sort((a, b) => Math.abs(a - this.targetFrame) - Math.abs(b - this.targetFrame));
    this.pumpQueue();
  }

  getStats(): FrameManagerStats {
    return { ...this.stats, cacheSize: this.cache.size, queued: this.queue.length };
  }

  destroy() {
    this.destroyed = true;
    this.queue.length = 0;
    this.cache.forEach((image) => {
      image.onload = null;
      image.onerror = null;
      image.src = '';
    });
    this.cache.clear();
    this.pending.clear();
  }

  private maintainWindow(center: number) {
    const renderWindow = this.mobile ? Math.max(6, Math.floor(this.config.renderWindow * 0.5)) : this.config.renderWindow;
    const prefetchWindow = this.mobile ? Math.max(8, Math.floor(this.config.prefetchWindow * 0.5)) : this.config.prefetchWindow;
    const start = Math.max(0, center - renderWindow);
    const end = Math.min(this.config.totalFrames - 1, center + renderWindow + prefetchWindow);
    for (let index = start; index <= end; index += 1) this.preload(index);

    const keepRadius = renderWindow + prefetchWindow;
    this.cache.forEach((image, index) => {
      if (Math.abs(index - center) > keepRadius) {
        image.src = '';
        this.cache.delete(index);
      }
    });
    if (this.cache.size > this.config.cacheLimit) {
      const farthest = [...this.cache.keys()].sort((a, b) => Math.abs(b - center) - Math.abs(a - center));
      while (this.cache.size > this.config.cacheLimit && farthest.length > 0) {
        const index = farthest.shift();
        if (index === undefined) break;
        const image = this.cache.get(index);
        if (image) image.src = '';
        this.cache.delete(index);
      }
    }
  }

  private pumpQueue() {
    const maxConcurrent = this.mobile ? 2 : 4;
    while (!this.destroyed && this.activeLoads < maxConcurrent && this.queue.length > 0) {
      const next = this.queue.shift();
      if (next === undefined || this.cache.has(next) || this.pending.has(next)) continue;
      this.activeLoads += 1;
      const startedAt = performance.now();
      const promise = loadImage(framePath(next, this.config))
        .then((image) => {
          if (this.destroyed) return null;
          this.cache.set(next, image);
          this.stats.loaded += 1;
          const duration = performance.now() - startedAt;
          this.stats.averageLoadMs = this.stats.averageLoadMs === 0 ? duration : this.stats.averageLoadMs * 0.85 + duration * 0.15;
          this.onLoad?.(this.getStats());
          return image;
        })
        .catch(() => null)
        .finally(() => {
          this.activeLoads -= 1;
          this.pending.delete(next);
          this.pumpQueue();
        });
      this.pending.set(next, promise);
    }
  }
}
