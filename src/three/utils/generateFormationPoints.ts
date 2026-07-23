const FORMATION_WIDTH = 1024;
const FORMATION_HEIGHT = 320;
const ALPHA_THRESHOLD = 32;

function getDisplayFont() {
  if (typeof document === 'undefined') return '700 220px Space Grotesk, Inter, sans-serif';
  const fontFamily = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim();
  return `700 220px ${fontFamily || 'Space Grotesk, Inter, sans-serif'}`;
}

function collectTextPixels() {
  const canvas = document.createElement('canvas');
  canvas.width = FORMATION_WIDTH;
  canvas.height = FORMATION_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) return [];

  context.clearRect(0, 0, FORMATION_WIDTH, FORMATION_HEIGHT);
  context.fillStyle = '#FFFFFF';
  context.font = getDisplayFont();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('JCC', FORMATION_WIDTH * 0.5, FORMATION_HEIGHT * 0.52);

  return collectOpaquePixels(context);
}

function collectOpaquePixels(context: CanvasRenderingContext2D) {
  const { data } = context.getImageData(0, 0, FORMATION_WIDTH, FORMATION_HEIGHT);
  const points: Array<[number, number]> = [];

  for (let y = 0; y < FORMATION_HEIGHT; y += 2) {
    for (let x = 0; x < FORMATION_WIDTH; x += 2) {
      const alpha = data[(y * FORMATION_WIDTH + x) * 4 + 3];
      if (alpha > ALPHA_THRESHOLD) points.push([x, y]);
    }
  }

  return points;
}

function pointsFromImage(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = FORMATION_WIDTH;
  canvas.height = FORMATION_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context || !image.naturalWidth || !image.naturalHeight) return [];

  const scale = Math.min(FORMATION_WIDTH / image.naturalWidth, FORMATION_HEIGHT / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.clearRect(0, 0, FORMATION_WIDTH, FORMATION_HEIGHT);
  context.drawImage(image, (FORMATION_WIDTH - width) * 0.5, (FORMATION_HEIGHT - height) * 0.5, width, height);
  return collectOpaquePixels(context);
}

function sampleNormalizedPoints(count: number, pixels: Array<[number, number]>) {
  const points = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const [x, y] = pixels[Math.floor(Math.random() * pixels.length)];
    const i3 = index * 3;
    points[i3] = (x / FORMATION_WIDTH - 0.5) * 2;
    points[i3 + 1] = (0.5 - y / FORMATION_HEIGHT) * 2;
    points[i3 + 2] = (Math.random() - 0.5) * 0.3;
  }
  return points;
}

function createFallbackPoints(count: number) {
  const points = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const i3 = index * 3;
    points[i3] = 0;
    points[i3 + 1] = 0;
    points[i3 + 2] = (Math.random() - 0.5) * 0.3;
  }
  return points;
}

/**
 * Generates a fixed-size JCC formation in normalized coordinates.
 * A future public/textures/mark.svg can replace the raster source without
 * changing the particle attribute or shader contract.
 */
export function generateFormationPoints(count: number): Float32Array {
  const safeCount = Math.max(0, Math.floor(count));
  if (safeCount === 0) return new Float32Array(0);
  if (typeof document === 'undefined') return createFallbackPoints(safeCount);

  const pixels = collectTextPixels();
  if (pixels.length === 0) return createFallbackPoints(safeCount);

  return sampleNormalizedPoints(safeCount, pixels);
}

/** Loads an optional same-origin mark.svg and returns null when it is absent. */
export function loadMarkFormationPoints(count: number): Promise<Float32Array | null> {
  if (typeof window === 'undefined' || typeof Image === 'undefined' || count <= 0) return Promise.resolve(null);

  return new Promise((resolve) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      const pixels = pointsFromImage(image);
      resolve(pixels.length > 0 ? sampleNormalizedPoints(count, pixels) : null);
    };
    image.onerror = () => resolve(null);
    image.src = '/textures/mark.svg';
  });
}
