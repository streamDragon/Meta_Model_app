// The rules behind the levers lab. They are an authored teaching model that makes
// one idea visible (small change, different picture). They measure nobody.

/** What the client's world looks, sounds and feels like. Every value is 0..1. */
export interface World {
  light: number;
  width: number;
  /** Share of people turned away. */
  crowd: number;
  /** Size of the threatening figure. */
  loom: number;
  fog: number;
  /** How many ways forward are visible. */
  paths: number;
  voice: number;
  weight: number;
  /** How close the listener stands. */
  contact: number;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const WORLD_KEYS = ['light', 'width', 'crowd', 'loom', 'fog', 'paths', 'voice', 'weight', 'contact'] as const;

export function clampWorld(world: World): World {
  const next = { ...world };
  for (const key of WORLD_KEYS) next[key] = clamp(world[key]);
  return next;
}

// ---------------------------------------------------------------- words

export type WordKind = 'who' | 'what' | 'when' | 'choice' | 'meaning';
/** 0 = as first said, 1 = partly clarified, 2 = specific. */
export type Notch = 0 | 1 | 2;

export const CLOSED_WORLD: World = {
  light: 0.12, width: 0.1, crowd: 1, loom: 0.9, fog: 0.8, paths: 0.05, voice: 1, weight: 0.95, contact: 0.5,
};

const WORD_EFFECT: Record<WordKind, Partial<World>> = {
  who: { crowd: -0.8, width: 0.25, voice: -0.3, light: 0.15 },
  what: { fog: -0.7, loom: -0.45, weight: -0.3, voice: -0.15, light: 0.1 },
  when: { light: 0.5, width: 0.4, paths: 0.45, weight: -0.25, crowd: -0.2, loom: -0.1, voice: -0.15, fog: -0.2 },
  choice: { paths: 0.6, weight: -0.4, width: 0.3, light: 0.15, voice: -0.1 },
  meaning: { loom: -0.4, voice: -0.45, crowd: -0.5, weight: -0.2, light: 0.2, width: 0.15, fog: -0.3 },
};
const NOTCH_SCALE: Record<Notch, number> = { 0: 0, 1: 0.45, 2: 1 };

export function worldFromWords(words: readonly { kind: WordKind; notch: Notch }[]): World {
  const world = { ...CLOSED_WORLD };
  for (const { kind, notch } of words) {
    for (const key of WORLD_KEYS) world[key] += (WORD_EFFECT[kind][key] ?? 0) * NOTCH_SCALE[notch];
  }
  return clampWorld(world);
}

// ---------------------------------------------------------------- my action

/** 0..1. stance: with the person → challenging. tone: sharp → soft. pace: fast → slow. */
export interface Action { stance: number; precision: number; tone: number; pace: number }
export type ActionZone = 'closed' | 'guarded' | 'heard' | 'vague' | 'opening';

export function actionForces({ stance, precision, tone, pace }: Action) {
  const contact = clamp(0.1 + 0.4 * tone + 0.22 * pace + 0.38 * (1 - stance));
  const pressure = clamp(1.5 * stance * (1 - contact) + 0.25 * (1 - tone) + 0.2 * (1 - pace));
  const movement = clamp(1.15 * stance * contact * (0.45 + 0.55 * precision) + 0.25 * precision * contact - 0.6 * pressure);
  return { contact, pressure, movement };
}

export function actionZone(action: Action): ActionZone {
  const { contact, pressure, movement } = actionForces(action);
  if (pressure > 0.6) return 'closed';
  if (movement >= 0.5) return 'opening';
  if (contact < 0.5) return 'guarded';
  return action.precision < 0.35 ? 'vague' : 'heard';
}

export function worldFromAction(action: Action): World {
  const { contact, pressure, movement } = actionForces(action);
  return clampWorld({
    light: 0.2 + 0.8 * movement - 0.1 * pressure,
    width: 0.2 + 0.85 * movement + 0.1 * contact - 0.2 * pressure,
    crowd: 1 - movement,
    loom: 0.5 - 0.5 * movement + 0.5 * pressure,
    fog: 0.85 - 0.9 * action.precision * contact,
    paths: 0.1 + movement - 0.1 * pressure,
    voice: 0.75 - 0.55 * movement - 0.15 * contact + 0.35 * pressure,
    weight: 0.8 - 0.5 * movement - 0.2 * contact + 0.25 * pressure,
    contact,
  });
}

// ---------------------------------------------------------------- their inner picture

/** 0..1. picture: far and small → close and huge. */
export interface Inner { picture: number; light: number; voice: number; weight: number }
export type InnerZone = 'flooded' | 'pressed' | 'room' | 'detached';

export function innerZone({ picture, voice, weight }: Inner): InnerZone {
  if (picture < 0.2 && voice < 0.2 && weight < 0.2) return 'detached';
  const load = 0.35 * picture + 0.3 * voice + 0.35 * weight;
  return load > 0.7 ? 'flooded' : load > 0.42 ? 'pressed' : 'room';
}

export function worldFromInner(inner: Inner): World {
  const load = 0.35 * inner.picture + 0.3 * inner.voice + 0.35 * inner.weight;
  const detached = innerZone(inner) === 'detached';
  return clampWorld({
    light: inner.light,
    width: 1 - 0.85 * inner.picture,
    crowd: detached ? 0.9 : 0.1 + 0.9 * load,
    loom: inner.picture,
    fog: detached ? 0.95 : 0.7 * (1 - inner.light),
    paths: detached ? 0.1 : 1.1 - load,
    voice: inner.voice,
    weight: inner.weight,
    contact: detached ? 0.1 : 0.6,
  });
}

// ---------------------------------------------------------------- see / hear / feel

export function senses(world: World): { see: string; hear: string; feel: string } {
  const light = world.light < 0.35 ? 'חשוך' : world.light < 0.65 ? 'יש קצת אור' : 'מואר';
  const people = world.crowd > 0.7 ? 'כולם עם הגב אליי' : world.crowd > 0.3 ? 'חלק מהאנשים פונים אליי' : 'אפשר לראות פנים';
  const edges = world.width < 0.35 ? 'הקירות סוגרים' : world.width > 0.7 ? 'יש אופק' : 'נפתח רווח';
  return {
    see: `${light}, ${people}, ${edges}.`,
    hear: world.voice > 0.7 ? 'אותו משפט בראש, חזק, שוב ושוב.'
      : world.voice > 0.35 ? 'המשפט עוד שם, אבל שומעים גם דברים אחרים.'
        : 'שקט יחסי. אפשר לשמוע את מי שמולי.',
    feel: world.weight > 0.7 ? 'אבן על הכתפיים, נשימה קצרה.'
      : world.weight > 0.35 ? 'המשקל ירד קצת, הנשימה נכנסת.'
        : 'הגב מזדקף, יש אוויר.',
  };
}
