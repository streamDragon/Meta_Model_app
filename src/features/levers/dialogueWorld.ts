// Turns the state the two dialogue simulators already keep into the shared world
// picture. No new score is invented here; the picture only shows existing ones.
import type { ResponseQuality } from '../../data/conversationSkills';
import type { SimulatedState } from '../sleight/simulation';
import { clampWorld, WORLD_KEYS, type World } from './leverEngine';

export interface DialogueTurnResult { quality: ResponseQuality; repair?: ResponseQuality }

const OPENING: Record<ResponseQuality, number> = { helpful: 1, mixed: 0.4, unhelpful: 0 };

/** Conversation gym. connection is the game's 8..92 meter. */
export function worldFromConversation(connection: number, results: readonly DialogueTurnResult[], turnCount: number): World {
  const near = (connection - 8) / 84;
  const opened = results.reduce((sum, r) => sum + Math.max(OPENING[r.quality], r.repair === 'helpful' ? 0.6 : 0), 0) / turnCount;
  return clampWorld({
    light: 0.15 + 0.55 * opened + 0.2 * near,
    width: 0.15 + 0.5 * opened + 0.25 * near,
    crowd: 1 - 0.6 * opened - 0.3 * near,
    loom: 0.9 - 0.4 * opened - 0.35 * near,
    fog: 0.8 - 0.55 * opened - 0.1 * near,
    paths: 0.05 + 0.65 * opened + 0.2 * near,
    voice: 1 - 0.4 * opened - 0.4 * near,
    weight: 0.95 - 0.4 * opened - 0.35 * near,
    contact: near,
  });
}

/**
 * Sleight-of-mouth simulator. The body and the distance follow the person's state at
 * once, because a listener can see them. Conviction and choices follow `reported`, the
 * last answer the person gave, so asking stays the only way to find out.
 */
export function worldFromSleight(state: SimulatedState, reported: SimulatedState, asked: readonly string[]): World {
  const has = (id: string) => (asked.includes(id) ? 1 : 0);
  const comfort = state.feeling / 10;
  const pressure = Math.min(1, state.pressure / 2);
  const conviction = reported.conviction / 10;
  const choices = reported.choices / 10;
  return clampWorld({
    light: 0.1 + 0.75 * choices + 0.15 * comfort,
    width: 0.1 + 0.8 * choices + 0.1 * has('value'),
    crowd: 1 - 0.6 * choices - 0.2 * has('whose') - 0.15 * comfort,
    loom: 0.3 + 0.6 * conviction - 0.25 * has('evidence') + 0.2 * pressure,
    fog: 0.85 - 0.25 * has('details') - 0.2 * has('evidence') - 0.15 * has('whose') - 0.15 * has('meaning'),
    paths: 0.05 + 0.95 * choices,
    voice: 0.1 + 0.9 * conviction,
    weight: 1 - 0.95 * comfort + 0.1 * pressure,
    contact: 0.3 + 0.7 * comfort - 0.4 * pressure,
  });
}

/** [the value went down, the value went up] */
const SHIFT_TEXT: Record<keyof World, readonly [string, string]> = {
  light: ['נהיה חשוך יותר', 'נכנס אור'],
  width: ['הקירות מתקרבים', 'נפתח אופק'],
  crowd: ['יותר פנים פונות אליו', 'אנשים מפנים את הגב'],
  loom: ['הצל קטן', 'הצל גדל'],
  fog: ['הערפל מתפזר', 'הערפל מתעבה'],
  paths: ['דרכים נסגרות', 'נראית עוד דרך'],
  voice: ['המשפט שבראש נחלש', 'המשפט שבראש מתחזק'],
  weight: ['המשקל יורד מהכתפיים', 'המשקל על הכתפיים גדל'],
  contact: ['אתם מתרחקים ממנו', 'אתם קרובים אליו יותר'],
};

/** Names the two strongest changes, so the learner links the last move to the picture. */
export function describeShift(before: World, after: World): string {
  return WORLD_KEYS
    .map((key) => ({ key, change: after[key] - before[key] }))
    .filter(({ change }) => Math.abs(change) > 0.03)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 2)
    .map(({ key, change }) => SHIFT_TEXT[key][change > 0 ? 1 : 0])
    .join(', ');
}
