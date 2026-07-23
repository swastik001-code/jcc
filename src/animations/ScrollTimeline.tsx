import { useCallback, type ReactNode } from 'react';
import { useSmoothScroll, type SmoothScrollState } from '../hooks/useSmoothScroll';
import { setScrollState } from './scrollStore';

export function ScrollTimelineProvider({ children }: { children: ReactNode }) {
  const handleScroll = useCallback((next: SmoothScrollState) => setScrollState(next), []);
  useSmoothScroll(handleScroll);
  return <>{children}</>;
}
