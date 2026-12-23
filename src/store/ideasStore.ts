import { EVERYDAY_IDEAS, type EverydayIdea } from '../data/everydayIdeas';

const KEY = 'everydayIdeas:v1';
export interface IdeaPlan { ideaId: string; when: string; then: string }
export interface IdeasState { plan: IdeaPlan | null; tried: Record<string, string> }

const known = (id: unknown): id is string => EVERYDAY_IDEAS.some((idea) => idea.id === id);

export function loadIdeas(): IdeasState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<IdeasState> | null;
    const plan = raw?.plan;
    const tried = raw?.tried && typeof raw.tried === 'object' ? raw.tried : {};
    return {
      plan: plan && known(plan.ideaId) && typeof plan.when === 'string' && typeof plan.then === 'string'
        ? { ideaId: plan.ideaId, when: plan.when, then: plan.then } : null,
      tried: Object.fromEntries(Object.entries(tried).filter(([id, note]) => known(id) && typeof note === 'string')),
    };
  } catch {
    return { plan: null, tried: {} };
  }
}

/** Returns false when the browser refused to store. */
export function saveIdeas(state: IdeasState): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

/** One untried idea a day; when all were tried, the whole list rotates. */
export function ideaOfTheDay(state: IdeasState, day: string): EverydayIdea {
  const open = EVERYDAY_IDEAS.filter((idea) => !(idea.id in state.tried));
  const pool = open.length ? open : EVERYDAY_IDEAS;
  return pool[Math.floor(Date.parse(day) / 86_400_000) % pool.length];
}
