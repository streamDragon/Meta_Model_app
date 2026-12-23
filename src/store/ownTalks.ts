import { INTENTS, type Intent } from '../lib/ownTalk';

const KEY = 'ownTalks:v1';
export type Outcome = 'opened' | 'stuck' | 'not-yet';
export interface OwnTalk { id: string; said: string; reply: string; intent: Intent; when: string; outcome?: Outcome; note?: string }

const isTalk = (t: Partial<OwnTalk> | null): t is OwnTalk => Boolean(t) && [t!.id, t!.said, t!.reply, t!.when].every((v) => typeof v === 'string')
  && INTENTS.some((i) => i.id === t!.intent);

export function loadTalks(): OwnTalk[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter(isTalk).slice(0, 30) : [];
  } catch { return []; }
}
/** Returns false when the browser refused to store. */
export function saveTalks(talks: readonly OwnTalk[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(talks.slice(0, 30))); return true; } catch { return false; }
}
export const waitingTalk = (talks: readonly OwnTalk[]) => talks.find((t) => !t.outcome) ?? null;
