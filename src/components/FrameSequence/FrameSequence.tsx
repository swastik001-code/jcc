import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { FrameSequenceManager } from '../../animations/FrameSequenceManager';
import { JCC_FRAME_SEQUENCE, type FrameSequenceConfig } from '../../animations/frameConfig';
import { useMediaQuery } from '../../hooks/useMediaQuery';

interface FrameSequenceProps {
  progress: number;
  config?: FrameSequenceConfig;
  className?: string;
  onLoadProgress?: (loaded: number, total: number) => void;
}

function drawContained(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement, image: HTMLImageElement, opacity: number) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height || opacity <= 0) return;
  const scale = Math.min(canvas.width / width, canvas.height / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;
  context.globalAlpha = opacity;
  context.drawImage(image, (canvas.width - drawWidth) * 0.5, (canvas.height - drawHeight) * 0.5, drawWidth, drawHeight);
}

export default function FrameSequence({ progress, config = JCC_FRAME_SEQUENCE, className, onLoadProgress }: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const manager = useMemo(() => new FrameSequenceManager(config, {
    mobile: isMobile,
    onLoad: (stats) => onLoadProgress?.(stats.loaded, config.totalFrames),
  }), [config, isMobile, onLoadProgress]);

  useEffect(() => {
    manager.setProgress(progress);
  }, [manager, progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    contextRef.current = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!contextRef.current) return;

    const draw = () => {
      const context = contextRef.current;
      if (!context) return;
      const pair = manager.getFramePair();
      if (!pair.first && !pair.second) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.save();
      drawContained(context, canvas, pair.first ?? pair.second!, pair.second ? 1 - pair.mix : 1);
      if (pair.second && pair.second !== pair.first) drawContained(context, canvas, pair.second, pair.mix);
      context.restore();
      canvas.dataset.frame = String(Math.round(pair.frame));
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      draw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();

    let rafId = 0;
    let lastTime = performance.now();
    const tick = (time: number) => {
      const delta = Math.min(0.1, Math.max(0.001, (time - lastTime) / 1000));
      lastTime = time;
      manager.tick(delta);
      draw();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      contextRef.current = null;
      manager.destroy();
    };
  }, [isMobile, manager]);

  const style = { '--frame-cache-window': `${config.renderWindow}` } as CSSProperties;
  return (
    <div ref={wrapperRef} className={`frame-sequence ${className ?? ''}`} style={style} aria-label="JCC cinematic frame sequence">
      <canvas ref={canvasRef} className="frame-sequence__canvas" />
    </div>
  );
}
