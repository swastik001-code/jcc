import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useScrollProgress } from '../../animations/scrollStore';
import { useMagnetic } from '../../hooks/useMagnetic';
import './Navbar.css';

const NAV_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/team', label: 'Team' },
  { path: '/events', label: 'Events' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/contact', label: 'Contact' },
];

function MagneticNavLink({ path, label, active }: { path: string; label: string; active: boolean }) {
  const { setRef, style, onPointerMove, onPointerLeave } = useMagnetic<HTMLSpanElement>({ radius: 90, strength: 0.16 });
  return (
    <motion.span ref={setRef} style={style} className="navbar__magnetic" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <Link to={path} data-cursor="view" className={`navbar__link ${active ? 'navbar__link--active' : ''}`} id={`nav-link-${label.toLowerCase()}`}>
        {label}
      </Link>
    </motion.span>
  );
}

export default function Navbar() {
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const location = useLocation();
  const { progress } = useScrollProgress();
  const isScrolled = progress > 0.01 || window.scrollY > 20;
  const isMobileOpen = mobileOpenPath === location.pathname;

  return (
    <nav className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`} id="navbar">
      <div className="navbar__inner container">
        <Link to="/" className="navbar__logo" id="nav-logo" data-cursor="view">
          <span className="navbar__logo-text">JCC</span>
        </Link>

        <div className={`navbar__links ${isMobileOpen ? 'navbar__links--open' : ''}`} id="nav-links">
          {NAV_LINKS.map(({ path, label }) => (
            <MagneticNavLink key={path} path={path} label={label} active={location.pathname === path} />
          ))}
        </div>

        <button
          className="navbar__toggle"
          onClick={() => setMobileOpenPath(isMobileOpen ? null : location.pathname)}
          aria-label="Toggle navigation"
          id="nav-toggle"
        >
          {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </nav>
  );
}
