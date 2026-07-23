import { useMotionValue, useSpring, type MotionValue } from 'framer-motion';
import { useCallback, useRef, type PointerEvent, type RefCallback } from 'react';

interface MagneticOptions {
  radius?: number;
  strength?: number;
}

interface MagneticResult<T extends HTMLElement> {
  setRef: RefCallback<T>;
  style: { x: MotionValue<number>; y: MotionValue<number> };
  onPointerMove: (event: PointerEvent<T>) => void;
  onPointerLeave: () => void;
}

export function useMagnetic<T extends HTMLElement>({ radius = 100, strength = 0.18 }: MagneticOptions = {}): MagneticResult<T> {
  const elementRef = useRef<T | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 420, damping: 28, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 420, damping: 28, mass: 0.35 });

  const ref = useCallback((element: T | null) => {
    elementRef.current = element;
  }, []);

  const onPointerMove = useCallback((event: PointerEvent<T>) => {
    const element = elementRef.current;
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > radius) {
      x.set(0);
      y.set(0);
      return;
    }
    const influence = 1 - distance / radius;
    x.set(dx * strength * influence);
    y.set(dy * strength * influence);
  }, [radius, strength, x, y]);

  const onPointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return { setRef: ref, style: { x: springX, y: springY }, onPointerMove, onPointerLeave };
}
