import { useSyncExternalStore } from 'react';
import type { SmoothScrollState } from '../hooks/useSmoothScroll';

export interface MasterTimelineState extends SmoothScrollState {
  cinematicProgress: number;
}

const masterTimelineStore = {
  state: { scroll: 0, limit: 0, progress: 0, cinematicProgress: 0 } as MasterTimelineState,
  listeners: new Set<() => void>(),
  update: (next: Partial<MasterTimelineState>) => {
    const changed = Object.entries(next).some(([key, value]) => masterTimelineStore.state[key as keyof MasterTimelineState] !== value);
    if (!changed) return;
    masterTimelineStore.state = { ...masterTimelineStore.state, ...next };
    masterTimelineStore.listeners.forEach((listener) => listener());
  },
  subscribe: (listener: () => void) => {
    masterTimelineStore.listeners.add(listener);
    return () => masterTimelineStore.listeners.delete(listener);
  },
  getSnapshot: () => masterTimelineStore.state,
};

export function setScrollState(state: SmoothScrollState) {
  masterTimelineStore.update(state);
}

export function setCinematicProgress(cinematicProgress: number) {
  masterTimelineStore.update({ cinematicProgress: Math.max(0, Math.min(1, cinematicProgress)) });
}

export function useMasterTimeline() {
  return useSyncExternalStore(masterTimelineStore.subscribe, masterTimelineStore.getSnapshot, masterTimelineStore.getSnapshot);
}

export function useCinematicProgress() {
  return useMasterTimeline().cinematicProgress;
}

export function useScrollProgress() {
  return useMasterTimeline();
}
