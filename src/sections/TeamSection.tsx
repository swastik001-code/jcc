import { useLayoutEffect, useRef } from 'react';
import { createAnimationContext, createStaggerReveal } from '../animations/gsap';
import { prefersReducedMotion } from '../utils/performance';
import './ContentSections.css';

const TEAM = [
  { meta: '01 / MENTORS', title: 'Guidance with room to roam.', copy: 'Experienced voices help ideas find direction without taking away the joy of discovery.' },
  { meta: '02 / MAKERS', title: 'Students who ship.', copy: 'Small teams turn experiments into demos, tools, and stories worth sharing.' },
  { meta: '03 / COMMUNITY', title: 'A wider interface.', copy: 'Every question, contribution, and collaboration expands what the club can make next.' },
];

export default function TeamSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const context = createAnimationContext(section, () => {
      if (prefersReducedMotion()) return;
      createStaggerReveal(section.querySelectorAll('.content-card'), {
        stagger: 0.12,
        y: 32,
        scrollTrigger: { trigger: section, start: 'top 76%', end: 'top 34%', scrub: true },
      });
    });
    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} className="content-section" aria-labelledby="team-section-title">
      <div className="container">
        <header className="content-section__header">
          <span className="content-section__index">03 / 06</span>
          <div>
            <p className="content-section__eyebrow">The makers</p>
            <h2 id="team-section-title" className="content-section__title">Different minds. One momentum.</h2>
            <p className="content-section__lede">The best work here happens at the edge of disciplines, where a new perspective changes the shape of the idea.</p>
          </div>
        </header>
        <div className="content-section__grid">
          {TEAM.map((member) => (
            <article className="content-card" key={member.meta}>
              <span className="content-card__meta">{member.meta}</span>
              <h3 className="content-card__title">{member.title}</h3>
              <p className="content-card__copy">{member.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
