import { useLayoutEffect, useRef } from 'react';
import { createAnimationContext, gsap } from '../animations/gsap';
import { prefersReducedMotion } from '../utils/performance';
import './ContentSections.css';

const EVENTS = [
  { meta: 'NEXT / 01', title: 'Signal Sessions', copy: 'Short talks and live builds for ideas that deserve a room, a screen, and a little momentum.' },
  { meta: 'NEXT / 02', title: 'Prototype Night', copy: 'Bring the half-finished thing. Leave with a sharper question and a better next move.' },
  { meta: 'NEXT / 03', title: 'JCC Showcase', copy: 'A public moment for the tools, experiments, and collaborations made by the club.' },
];

export default function EventSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const context = createAnimationContext(section, () => {
      if (prefersReducedMotion()) {
        gsap.set(section.querySelectorAll('.content-card--event'), { clipPath: 'inset(0 0 0% 0)' });
        return;
      }
      gsap.fromTo(section.querySelectorAll('.content-card--event'), { clipPath: 'inset(0 0 100% 0)' }, {
        clipPath: 'inset(0 0 0% 0)',
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: section, start: 'top 76%', end: 'top 24%', scrub: true },
      });
    });
    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} className="content-section" aria-labelledby="event-section-title">
      <div className="container">
        <header className="content-section__header">
          <span className="content-section__index">04 / 06</span>
          <div>
            <p className="content-section__eyebrow">The calendar</p>
            <h2 id="event-section-title" className="content-section__title">Make the moment visible.</h2>
            <p className="content-section__lede">Events turn private experiments into shared energy - a reason to show up, look closer, and keep going.</p>
          </div>
        </header>
        <div className="content-section__grid">
          {EVENTS.map((event) => (
            <article className="content-card content-card--event" key={event.meta}>
              <span className="content-card__meta">{event.meta}</span>
              <h3 className="content-card__title">{event.title}</h3>
              <p className="content-card__copy">{event.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
