import PageIntro from '../components/PageIntro';
import EventSection from '../sections/EventSection';

export default function Events() {
  return (
    <div className="page">
      <PageIntro index="04 / 06" eyebrow="THE CALENDAR" title="Events" copy="Discover the experiments, showcases, and shared moments that bring the JCC community together." />
      <EventSection />
    </div>
  );
}
