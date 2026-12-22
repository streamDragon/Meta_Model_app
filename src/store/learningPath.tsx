import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { PATHS, type LearningPath } from '../data/paths';

export const PATH_STORAGE_KEY = 'learningPath:v1';

interface PathState { activeId: string | null; done: Record<string, string[]> }

interface PathContextValue {
  path: LearningPath | null;
  doneIn: (pathId: string) => readonly string[];
  choose: (pathId: string) => void;
  leave: () => void;
  completeStep: (featureId: string) => void;
}

const EMPTY: PathState = { activeId: null, done: {} };

function load(): PathState {
  try {
    const raw = JSON.parse(localStorage.getItem(PATH_STORAGE_KEY) ?? 'null') as Partial<PathState> | null;
    if (!raw || typeof raw !== 'object') return EMPTY;
    const done: Record<string, string[]> = {};
    for (const path of PATHS) {
      const saved = raw.done?.[path.id];
      if (Array.isArray(saved)) done[path.id] = path.steps.map((s) => s.featureId).filter((id) => saved.includes(id));
    }
    return { activeId: PATHS.some((p) => p.id === raw.activeId) ? raw.activeId ?? null : null, done };
  } catch {
    return EMPTY;
  }
}

function save(state: PathState) {
  try { localStorage.setItem(PATH_STORAGE_KEY, JSON.stringify(state)); } catch { /* keep in memory only */ }
}

/** First step not yet done; null when the whole path is done. */
export function nextStep(path: LearningPath, done: readonly string[]) {
  return path.steps.find((step) => !done.includes(step.featureId)) ?? null;
}

const PathContext = createContext<PathContextValue | null>(null);

export function LearningPathProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PathState>(load);
  const update = useCallback((change: (old: PathState) => PathState) => {
    setState((old) => { const next = change(old); save(next); return next; });
  }, []);
  const value = useMemo<PathContextValue>(() => ({
    path: PATHS.find((p) => p.id === state.activeId) ?? null,
    doneIn: (pathId) => state.done[pathId] ?? [],
    choose: (pathId) => update((old) => ({ ...old, activeId: pathId })),
    leave: () => update((old) => ({ ...old, activeId: null })),
    completeStep: (featureId) => update((old) => {
      if (!old.activeId) return old;
      const done = old.done[old.activeId] ?? [];
      return done.includes(featureId) ? old : { ...old, done: { ...old.done, [old.activeId]: [...done, featureId] } };
    }),
  }), [state, update]);
  return <PathContext.Provider value={value}>{children}</PathContext.Provider>;
}

export function useLearningPath(): PathContextValue {
  const ctx = useContext(PathContext);
  if (!ctx) throw new Error('useLearningPath must be used inside LearningPathProvider');
  return ctx;
}
