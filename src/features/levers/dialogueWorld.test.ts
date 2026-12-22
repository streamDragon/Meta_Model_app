import { describe, expect, it } from 'vitest';
import { CONVERSATION_SCENARIOS } from '../../data/conversationScenarios';
import { CONVERSATION_INNER_VOICE } from '../../data/conversationPresentation';
import { applyConversationMove, applyRepairChoice, STARTING_CONNECTION } from '../../lib/conversationMomentum';
import { describeShift, worldFromConversation, worldFromSleight } from './dialogueWorld';

const base = { feeling: 3, conviction: 9, choices: 2, pressure: 0, turns: 0 };

describe('conversation world', () => {
  const start = worldFromConversation(STARTING_CONNECTION, [], 2);

  it('opens after a helpful move, closes after an unhelpful one, and recovers after a repair', () => {
    const good = worldFromConversation(applyConversationMove(STARTING_CONNECTION, 'helpful'), [{ quality: 'helpful' }], 2);
    const badScore = applyConversationMove(STARTING_CONNECTION, 'unhelpful');
    const bad = worldFromConversation(badScore, [{ quality: 'unhelpful' }], 2);
    const repaired = worldFromConversation(applyRepairChoice(badScore, 'helpful'), [{ quality: 'unhelpful', repair: 'helpful' }], 2);
    expect(good.light).toBeGreaterThan(start.light);
    expect(good.contact).toBeGreaterThan(start.contact);
    expect(bad.weight).toBeGreaterThan(start.weight);
    expect(bad.contact).toBeLessThan(start.contact);
    expect(repaired.light).toBeGreaterThan(bad.light);
    expect(repaired.light).toBeLessThan(good.light);
  });

  it('has an inner sentence for every scenario', () => {
    for (const s of CONVERSATION_SCENARIOS) expect(CONVERSATION_INNER_VOICE[s.id], s.id).toBeTruthy();
  });
});

describe('sleight world', () => {
  it('shows body and distance at once, but conviction and choices only after asking', () => {
    const after = { ...base, feeling: 5, conviction: 6, choices: 5 };
    const before = worldFromSleight(base, base, ['meaning']);
    const unasked = worldFromSleight(after, base, ['meaning']);
    expect(unasked.weight).toBeLessThan(before.weight);
    expect(unasked.contact).toBeGreaterThan(before.contact);
    expect(unasked.voice).toBe(before.voice);
    expect(unasked.paths).toBe(before.paths);
    const asked = worldFromSleight(after, after, ['meaning']);
    expect(asked.voice).toBeLessThan(before.voice);
    expect(asked.paths).toBeGreaterThan(before.paths);
  });

  it('clears the fog with every clarifying question', () => {
    const questions = ['details', 'whose', 'meaning', 'evidence'];
    const fog = questions.map((_, i) => worldFromSleight(base, base, questions.slice(0, i + 1)).fog);
    expect([...fog].sort((a, b) => b - a)).toEqual(fog);
    expect(fog[3]).toBeLessThan(0.2);
  });
});

describe('describeShift', () => {
  it('names the strongest changes and stays silent when nothing moved', () => {
    const a = worldFromSleight(base, base, []);
    expect(describeShift(a, a)).toBe('');
    expect(describeShift(a, worldFromSleight(base, base, ['details']))).toBe('הערפל מתפזר');
  });
});
