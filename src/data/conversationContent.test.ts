import { describe, expect, it } from 'vitest';
import { CONVERSATION_DECISION_PATHS } from './conversationDecisionPaths';
import { CONVERSATION_PRESENTATION } from './conversationPresentation';
import { CONVERSATION_REPAIRS } from './conversationRepair';
import { CONVERSATION_SCENARIOS } from './conversationScenarios';
import { CONVERSATION_PLACES } from './conversationSkills';

describe('conversation content', () => {
  it('gives every scenario all its layers and one clear best reply per choice', () => {
    for (const s of CONVERSATION_SCENARIOS) {
      const path = CONVERSATION_DECISION_PATHS[s.id];
      const sets = [...s.turns.map((t) => t.options), ...CONVERSATION_REPAIRS[s.id].map((r) => r.choices), path.direction.choices, path.method.choices];
      expect(sets, s.id).toHaveLength(6);
      for (const set of sets) {
        expect(set, s.id).toHaveLength(3);
        expect(set.filter((o) => o.quality === 'helpful'), s.id).toHaveLength(1);
      }
      expect(CONVERSATION_PRESENTATION[s.id].moments[1].speakerLine, s.id).toBeTruthy();
    }
    const ids = CONVERSATION_SCENARIOS.flatMap((s) => s.turns.flatMap((t) => t.options.map((o) => o.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has something to practise in every place', () => {
    for (const p of CONVERSATION_PLACES) expect(CONVERSATION_SCENARIOS.filter((s) => s.place === p.id).length).toBeGreaterThan(1);
  });
});
