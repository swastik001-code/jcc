/**
 * Performance utilities for the JCC website.
 */

/** Detect if the device is mobile based on screen width and touch capability */
export function isMobileDevice(): boolean {
  return (
    window.innerWidth <= 768 ||
    ('ontouchstart' in window && navigator.maxTouchPoints > 0)
  );
}

/** Detect if reduced motion is preferred */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Throttle function for performance-sensitive handlers */
export function throttle<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): T {
  let lastCall = 0;
  return ((...args: unknown[]) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn(...args);
    }
  }) as T;
}

/** Debounce function */
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): T & { cancel: () => void } {
  let timer: ReturnType<typeof setTimeout>;
  const debounced = ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T & { cancel: () => void };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

/** Get quality tier based on device capability */
export type QualityTier = 'high' | 'medium' | 'low';

export function getQualityTier(): QualityTier {
  if (prefersReducedMotion()) return 'low';

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl');

  if (!gl) return 'low';

  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = debugInfo
    ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
    : '';

  // Check for known low-performance GPUs
  const lowEnd = /intel|mali-4|mali-t[0-6]|adreno\s?[0-3]/i.test(renderer);

  if (isMobileDevice() || lowEnd) return 'medium';
  return 'high';
}
