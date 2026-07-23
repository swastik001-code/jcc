import PageIntro from '../components/PageIntro';
import AboutSection from '../sections/AboutSection';

export default function About() {
  return (
    <div className="page">
      <PageIntro index="02 / 06" eyebrow="ABOUT JCC" title="About JCC" copy="Jaipuria Computer Club - where curiosity becomes capability and innovation meets education." />
      <AboutSection />
    </div>
  );
}
