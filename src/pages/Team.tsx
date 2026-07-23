import PageIntro from '../components/PageIntro';
import TeamSection from '../sections/TeamSection';

export default function Team() {
  return (
    <div className="page">
      <PageIntro index="03 / 06" eyebrow="THE MAKERS" title="Our Team" copy="The minds behind JCC - students, mentors, and collaborators shaping what comes next." />
      <TeamSection />
    </div>
  );
}
