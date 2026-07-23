import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMagnetic } from '../../hooks/useMagnetic';
import './Footer.css';

const FOOTER_LINKS = [
  { path: '/about', label: 'About' },
  { path: '/team', label: 'Team' },
  { path: '/events', label: 'Events' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/contact', label: 'Contact' },
];

function MagneticFooterLink({ path, label }: { path: string; label: string }) {
  const { setRef, style, onPointerMove, onPointerLeave } = useMagnetic<HTMLSpanElement>({ radius: 90, strength: 0.14 });
  return (
    <motion.span ref={setRef} style={style} className="footer__magnetic" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <Link to={path} data-cursor="view" className="footer__link">{label}</Link>
    </motion.span>
  );
}

export default function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer__inner container">
        <div className="footer__top">
          <div className="footer__brand">
            <span className="footer__logo gradient-text">JCC</span>
            <p className="footer__tagline">Jaipuria Computer Club</p>
            <p className="footer__school">Seth Anandram Jaipuria School</p>
          </div>
          <div className="footer__nav">
            {FOOTER_LINKS.map(({ path, label }) => (
              <MagneticFooterLink key={path} path={path} label={label} />
            ))}
          </div>
        </div>
        <div className="footer__divider" />
        <div className="footer__bottom">
          <p className="footer__copy">&copy; {new Date().getFullYear()} Jaipuria Computer Club. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
