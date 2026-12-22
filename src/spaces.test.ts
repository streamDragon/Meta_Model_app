import { describe, expect, it } from 'vitest';
import { PATHS } from './data/paths';
import { FEATURES } from './registry';
import { SPACES, spaceOf } from './spaces';

describe('spaces', () => {
  it('places every screen in exactly one space', () => {
    const placed = SPACES.flatMap((space) => space.tabs.map((tab) => tab.id));
    expect([...placed].sort()).toEqual(FEATURES.map((f) => f.id).sort());
  });

  it('leaves room for the "more" button in the mobile bar', () => {
    expect(SPACES.filter((space) => space.inBottomNav)).toHaveLength(4);
  });

  it('finds the space of a tab', () => expect(spaceOf('rupture-workshop').id).toBe('sleight'));
});

describe('learning paths', () => {
  it('only uses real screens, each once per path', () => {
    const ids = new Set(FEATURES.map((f) => f.id));
    for (const path of PATHS) {
      const steps = path.steps.map((s) => s.featureId);
      expect(new Set(steps).size).toBe(steps.length);
      for (const step of steps) expect(ids.has(step), step).toBe(true);
    }
  });
});
