import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../animations/gsap';

export interface SmoothScrollState {
  scroll: number;
  limit: number;
  progress: number;
}

export function useSmoothScroll(
  onScroll?: (state: SmoothScrollState) => void
) {
  const onScrollRef = useRef(onScroll);

  useEffect(() => {
    onScrollRef.current = onScroll;
  }, [onScroll]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 2,
      smoothWheel: true,
    });

    const handleScroll = ({ scroll, limit, progress }: SmoothScrollState) => {
      onScrollRef.current?.({ scroll, limit, progress });
      ScrollTrigger.update();
    };

    lenis.on('scroll', handleScroll);

    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', handleScroll);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);
}
