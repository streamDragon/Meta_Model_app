import { describe, expect, it } from 'vitest';
import { INNER_INVITES, LEVER_CASES, lineFor, sentenceOf, START_ACTION, START_INNER } from './leverCases';
import { actionZone, innerZone, WORLD_KEYS, worldFromAction, worldFromInner, worldFromWords, type ActionZone, type InnerZone, type Notch } from './leverEngine';

const steps = [0, 0.25, 0.5, 0.75, 1];

describe('levers engine', () => {
  it('opens the world a little with every clarified word', () => {
    for (const item of LEVER_CASES) {
      const at = (notches: Notch[]) => worldFromWords(item.words.map((w, i) => ({ kind: w.kind, notch: notches[i] })));
      const path = [at([0, 0, 0]), at([1, 0, 0]), at([2, 0, 0]), at([2, 2, 0]), at([2, 2, 2])];
      for (let i = 1; i < path.length; i++) {
        expect(path[i].width).toBeGreaterThanOrEqual(path[i - 1].width);
        expect(path[i].voice).toBeLessThanOrEqual(path[i - 1].voice);
      }
      const last = path[path.length - 1];
      expect(last.light).toBeGreaterThan(0.6);
      expect(last.width).toBeGreaterThan(0.6);
      // Clarity does not erase the pain.
      expect(last.weight + last.voice).toBeGreaterThan(0);
    }
  });

  it('keeps every world value inside 0..1 and reaches every zone', () => {
    const zones = new Set<ActionZone>();
    const inner = new Set<InnerZone>();
    for (const a of steps) for (const b of steps) for (const c of steps) for (const d of steps) {
      const action = { stance: a, precision: b, tone: c, pace: d };
      const state = { picture: a, light: b, voice: c, weight: d };
      zones.add(actionZone(action));
      inner.add(innerZone(state));
      for (const world of [worldFromAction(action), worldFromInner(state)]) {
        for (const key of WORLD_KEYS) { expect(world[key]).toBeGreaterThanOrEqual(0); expect(world[key]).toBeLessThanOrEqual(1); }
      }
    }
    expect(zones.size).toBe(5);
    expect(inner.size).toBe(4);
  });

  it('needs contact before a challenge opens anything', () => {
    const challenge = { stance: 0.7, precision: 0.9, tone: 0.9, pace: 0.9 };
    expect(actionZone(challenge)).toBe('opening');
    expect(actionZone({ ...challenge, tone: 0, pace: 0 })).toBe('closed');
    expect(actionZone({ ...challenge, stance: 0 })).toBe('heard');
    expect(actionZone(START_ACTION)).toBe('closed');
    expect(innerZone(START_INNER)).toBe('flooded');
  });

  it('suggests a response that never lands as pressure', () => {
    for (const invite of Object.values(INNER_INVITES)) expect(['closed', 'guarded']).not.toContain(actionZone(invite.action));
    expect(actionZone(INNER_INVITES.room.action)).toBe('opening');
  });

  it('builds complete sentences', () => {
    expect(sentenceOf(LEVER_CASES[0], [2, 2, 2])).toBe('המנהל שלי לא ענה על שתי ההודעות שלי השבוע.');
    for (const item of LEVER_CASES) {
      expect(sentenceOf(item, [0, 1, 2])).not.toMatch(/[{}]|undefined/);
      expect(lineFor(item, START_ACTION)).toBe(item.lines.challengeGeneral[0]);
    }
  });
});
