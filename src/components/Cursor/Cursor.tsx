import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import './Cursor.css';

type CursorMode = 'default' | 'view' | 'drag' | 'scroll';

export default function Cursor() {
  const isCoarse = useMediaQuery('(pointer: coarse)');
  const [mode, setMode] = useState<CursorMode>('default');
  const [active, setActive] = useState(false);
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 360, damping: 32, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 360, damping: 32, mass: 0.45 });

  useEffect(() => {
    if (isCoarse) return undefined;
    const handlePointerMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setActive(true);
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      const nextMode = target?.dataset.cursor;
      setMode(nextMode === 'view' || nextMode === 'drag' || nextMode === 'scroll' ? nextMode : 'default');
    };
    const handlePointerLeave = () => setActive(false);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.classList.add('has-custom-cursor');
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.classList.remove('has-custom-cursor');
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [isCoarse, rawX, rawY]);

  if (isCoarse) return null;

  return (
    <div className={`custom-cursor custom-cursor--${mode} ${active ? 'custom-cursor--active' : ''}`} aria-hidden="true">
      <motion.span className="custom-cursor__dot" style={{ x: rawX, y: rawY }} />
      <motion.span className="custom-cursor__ring" style={{ x: ringX, y: ringY }} />
      <motion.span className="custom-cursor__label" style={{ x: ringX, y: ringY }}>{mode === 'default' ? '' : mode}</motion.span>
    </div>
  );
}
