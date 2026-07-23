import './PageIntro.css';

interface PageIntroProps {
  index: string;
  eyebrow: string;
  title: string;
  copy: string;
}

export default function PageIntro({ index, eyebrow, title, copy }: PageIntroProps) {
  return (
    <section className="page-intro container">
      <div className="page-intro__topline"><span>{index}</span><span>{eyebrow}</span></div>
      <div className="page-intro__content"><h1>{title}</h1><p>{copy}</p></div>
      <div className="page-intro__line" aria-hidden="true" />
    </section>
  );
}
