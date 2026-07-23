import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Lenis drives the browser's scroll position, so ScrollTrigger should never
// create its own competing animation loop. The shared ticker is configured in
// useSmoothScroll and calls ScrollTrigger.update from Lenis' scroll event.
export function createAnimationContext(
  scope: Element | null,
  setup: () => void
) {
  return gsap.context(setup, scope ?? undefined);
}

export function createScrubTimeline() {
  return gsap.timeline({
    paused: true,
    defaults: { ease: 'none' },
  });
}

// Default animation configurations
export const ANIMATION_DEFAULTS = {
  ease: 'power3.out',
  duration: 1,
} as const;

// Reusable fade-in animation creator
export function createFadeIn(
  element: gsap.TweenTarget,
  options: {
    y?: number;
    delay?: number;
    duration?: number;
    scrollTrigger?: ScrollTrigger.Vars;
  } = {}
) {
  const { y = 40, delay = 0, duration = 1, scrollTrigger } = options;

  return gsap.fromTo(
    element,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      delay,
      ease: ANIMATION_DEFAULTS.ease,
      scrollTrigger: scrollTrigger
        ? {
            start: 'top 85%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
            ...scrollTrigger,
          }
        : undefined,
    }
  );
}

// Staggered reveal for lists/grids
export function createStaggerReveal(
  elements: gsap.TweenTarget,
  options: {
    stagger?: number;
    y?: number;
    scrollTrigger?: ScrollTrigger.Vars;
  } = {}
) {
  const { stagger = 0.1, y = 30, scrollTrigger } = options;

  return gsap.fromTo(
    elements,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger,
      ease: ANIMATION_DEFAULTS.ease,
      scrollTrigger: scrollTrigger
        ? {
            start: 'top 85%',
            toggleActions: 'play none none reverse',
            ...scrollTrigger,
          }
        : undefined,
    }
  );
}

// Parallax scroll effect
export function createParallax(
  element: gsap.TweenTarget,
  speed: number = 0.5,
  scrollTrigger?: ScrollTrigger.Vars
) {
  return gsap.to(element, {
    y: () => speed * 100,
    ease: 'none',
    scrollTrigger: {
      trigger: element as gsap.DOMTarget,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      ...scrollTrigger,
    },
  });
}

// Clean up all ScrollTrigger instances
export function killAllScrollTriggers() {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

export { gsap, ScrollTrigger };
