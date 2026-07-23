import { useLayoutEffect, useRef } from 'react';
import { createAnimationContext, gsap } from '../animations/gsap';
import { prefersReducedMotion } from '../utils/performance';
import './ContentSections.css';

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const context = createAnimationContext(section, () => {
      if (prefersReducedMotion()) {
        gsap.set('.content-section__body', { clipPath: 'inset(0 0 0% 0)' });
        return;
      }
      gsap.fromTo('.content-section__body', { clipPath: 'inset(0 0 100% 0)' }, {
        clipPath: 'inset(0 0 0% 0)',
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top 78%', end: 'top 28%', scrub: true },
      });
    });
    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} className="content-section" aria-labelledby="about-section-title">
      <div className="container">
        <header className="content-section__header">
          <span className="content-section__index">02 / 06</span>
          <div>
            <p className="content-section__eyebrow">A place to begin</p>
            <h2 id="about-section-title" className="content-section__title">Build a signal of your own.</h2>
            <p className="content-section__lede">JCC is a student-led space for turning curiosity into clear, useful, and expressive technology.</p>
          </div>
        </header>
        <div className="content-section__body">
          <div className="content-section__body-copy">
            <p>We make room for the first question, the rough prototype, and the generous critique that makes the next version stronger.</p>
            <p>Across code, design, robotics, and emerging tools, the club is less about a single answer and more about building the confidence to keep exploring.</p>
          </div>
          <aside className="content-section__signal" aria-label="JCC principles">
            <span className="content-section__signal-value">01—03</span>
            <span className="content-section__signal-label">Question / Make / Share</span>
          </aside>
        </div>
      </div>
    </section>
  );
}
