import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import './PageTransition.css';

interface PageTransitionProps {
  children: ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const reducedMotion = useReducedMotion();
  const duration = reducedMotion ? 0 : 0.72;
  return (
    <motion.div
      className="page-transition"
      initial={{ opacity: 0, y: 12 }}
      animate={{
        opacity: 1,
        y: 0,
        clipPath: 'inset(0 0% 0 0%)',
        transition: {
          duration,
          ease: [0.16, 1, 0.3, 1] as const,
        },
      }}
      exit={{
        opacity: 0,
        y: -8,
        clipPath: 'inset(0 0 0 100%)',
        transition: {
          duration: reducedMotion ? 0 : 0.56,
          ease: [0.4, 0, 1, 1] as const,
        },
      }}
    >
      {children}
    </motion.div>
  );
}
