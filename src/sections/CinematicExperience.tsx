import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { createAnimationContext, createScrubTimeline, gsap, ScrollTrigger } from '../animations/gsap';
import { setCinematicProgress, useCinematicProgress, useScrollProgress } from '../animations/scrollStore';
import FrameSequence from '../components/FrameSequence/FrameSequence';
import './CinematicExperience.css';

const SCENES = [
  { eyebrow: '01 / ORIGIN', title: ['Where curiosity', 'becomes capability.'], copy: 'Jaipuria Computer Club is a space for students who build, explore, and think beyond the screen.', position: 'left' },
  { eyebrow: '02 / SIGNAL', title: ['Ideas become', 'visible.'], copy: 'A community tuned to the rhythm of technology — sharing knowledge, experiments, and momentum.', position: 'right' },
  { eyebrow: '03 / MAKERS', title: ['Learn by', 'shipping.'], copy: 'From code to creative technology, JCC turns questions into working things and working things into confidence.', position: 'left' },
  { eyebrow: '04 / TOGETHER', title: ['Better in', 'formation.'], copy: 'The team is the interface. Collaborate, challenge assumptions, and make room for the next idea.', position: 'right' },
  { eyebrow: '05 / JCC', title: ['Make the', 'next move.'], copy: 'Enter a club built for the curious. The next chapter starts with one small experiment.', position: 'center' },
] as const;

export default function CinematicExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRefs = useRef<Array<HTMLDivElement | null>>([]);
  const headlineRefs = useRef<Array<HTMLHeadingElement | null>>([]);
  const timelineRef = useRef<ReturnType<typeof createScrubTimeline> | null>(null);
  const progress = useCinematicProgress();
  const { scroll } = useScrollProgress();
  const previousScroll = useRef(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const context = createAnimationContext(section, () => {
      const timeline = createScrubTimeline();
      sceneRefs.current.forEach((scene, index) => {
        if (!scene) return;
        const enter = index * 0.2;
        const exit = Math.min(1, enter + 0.2);
        const chars = scene.querySelectorAll<HTMLElement>('.story-scene__char');
        timeline.fromTo(scene, { autoAlpha: 0, y: index % 2 === 0 ? 26 : -26 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power2.out' }, enter);
        timeline.fromTo(chars, { yPercent: 115, opacity: 0, rotateZ: index % 2 === 0 ? 1.5 : -1.5 }, { yPercent: 0, opacity: 1, rotateZ: 0, duration: 0.08, stagger: 0.006, ease: 'power3.out' }, enter + 0.012);
        if (index < SCENES.length - 1) {
          timeline.to(chars, { yPercent: -115, opacity: 0, duration: 0.07, stagger: 0.004, ease: 'power2.in' }, exit - 0.045);
          timeline.to(scene, { autoAlpha: 0, y: -18, duration: 0.08 }, exit - 0.04);
        }
      });
      timelineRef.current = timeline;
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => setCinematicProgress(self.progress),
      });
    });
    return () => {
      timelineRef.current = null;
      context.revert();
    };
  }, []);

  useEffect(() => {
    timelineRef.current?.progress(progress);
  }, [progress]);

  useLayoutEffect(() => {
    const velocity = Math.max(-24, Math.min(24, scroll - previousScroll.current));
    previousScroll.current = scroll;
    const activeIndex = Math.min(SCENES.length - 1, Math.floor(progress * SCENES.length));
    const activeHeadline = headlineRefs.current[activeIndex];
    if (!activeHeadline) return;
    gsap.to(headlineRefs.current.filter(Boolean), { skewX: 0, filter: 'blur(0px)', duration: 0.22, overwrite: true, ease: 'power2.out' });
    if (Math.abs(velocity) > 0.2) {
      gsap.to(activeHeadline, { skewX: velocity * 0.08, filter: `blur(${Math.min(1.6, Math.abs(velocity) * 0.025)}px)`, duration: 0.16, overwrite: true, ease: 'power2.out' });
    }
  }, [progress, scroll]);

  useEffect(() => () => setCinematicProgress(0), []);

  const style = { '--story-progress': progress, '--story-halo': `${18 + progress * 28}%` } as CSSProperties;
  return (
    <section ref={sectionRef} className="cinematic-experience" style={style}>
      <div className="cinematic-experience__sticky" data-cursor="scroll">
        <div className="cinematic-experience__grid" aria-hidden="true" />
        <div className="cinematic-experience__halo" aria-hidden="true" />
        <FrameSequence progress={progress} className="cinematic-experience__frames" />
        <div className="cinematic-experience__meta cinematic-experience__meta--top"><span>JCC / 2026</span><span>SCROLL TO EXPLORE</span></div>
        <div className="cinematic-experience__progress" aria-hidden="true"><span>{String(Math.round(progress * 100)).padStart(2, '0')}</span><i style={{ transform: `scaleX(${Math.max(0.02, progress)})` }} /><span>100</span></div>
        <div className="cinematic-experience__scenes">
          {SCENES.map((scene, index) => (
            <div key={scene.eyebrow} ref={(element) => { sceneRefs.current[index] = element; }} className={`story-scene story-scene--${scene.position}`}>
              <p className="story-scene__eyebrow">{scene.eyebrow}</p>
              <h1 ref={(element) => { headlineRefs.current[index] = element; }} aria-label={scene.title.join(' ')}>
                {scene.title.map((line) => <span className="story-scene__line" key={line} aria-hidden="true">{Array.from(line).map((character, characterIndex) => <span className="story-scene__char" key={`${line}-${characterIndex}`}>{character === ' ' ? '\u00a0' : character}</span>)}</span>)}
              </h1>
              <p className="story-scene__copy">{scene.copy}</p>
            </div>
          ))}
        </div>
        <div className="cinematic-experience__footer-note"><span className="status-dot" /><span>JAIPURIA COMPUTER CLUB</span></div>
      </div>
    </section>
  );
}
