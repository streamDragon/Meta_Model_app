import { describe, expect, it } from 'vitest';
import { findCues, mustStop, readReply } from './ownTalk';

const ids = (text: string) => findCues(text).map((cue) => cue.id);

describe('findCues', () => {
  it('finds the open words and points at their exact place', () => {
    const text = 'בגללך אנחנו תמיד מאחרים';
    const cues = findCues(text);
    expect(cues.map((c) => c.id)).toEqual(['cause', 'when']);
    for (const cue of cues) expect(text.slice(cue.start, cue.start + cue.word.length)).toBe(cue.word);
  });
  it('reads prefixes but not the inside of other words', () => {
    expect(ids('הוא אמר שתמיד קשה')).toContain('when');
    expect(ids('הלכנו לשוברים')).toEqual([]);
  });
  it('mentions vague words only when nothing stronger is there, and never overlaps', () => {
    expect(ids('זה לא עובד')).toEqual(['vague']);
    expect(ids('זה תמיד ככה')).toEqual(['when']);
    const cues = findCues('אף פעם אי אפשר לסמוך עליך, כולם אומרים, ברור שלא אכפת לך, את הכי אגואיסטית');
    expect(cues.length).toBeLessThanOrEqual(4);
    cues.slice(1).forEach((cue, i) => expect(cue.start).toBeGreaterThanOrEqual(cues[i].start + cues[i].word.length));
  });
});

describe('readReply', () => {
  const said = 'אף פעם אי אפשר לסמוך עליך';
  const notes = (text: string, intent: 'understand' | 'attune' | 'ask' = 'understand') => readReply(text, said, intent).map((n) => n.id);
  it('credits an echo and one question', () => expect(notes('מתי הרגשת שאי אפשר לסמוך עליי?')).toEqual(['echo', 'question']));
  it('points at words that often close a conversation', () => {
    expect(notes('למה תמיד הכול עליי?')).toEqual(expect.arrayContaining(['why', 'absolute']));
    expect(notes('תירגע, זה לא נורא')).toContain('dismiss');
    expect(notes('הבנתי, אבל אתה צריך לדבר יפה')).toEqual(expect.arrayContaining(['advice', 'but', 'no-question']));
  });
  it('fits the purpose the learner chose', () => {
    expect(notes('כשזה קרה נפגעתי, ואני רוצה שנקבע מראש', 'ask')).toContain('own');
    expect(notes('צריך לקבוע מראש', 'ask')).toContain('no-own');
  });
  it('says nothing about an empty reply', () => expect(notes('  ')).toEqual([]));
});

describe('mustStop', () => {
  it('stops for danger and lets everyday anger through', () => {
    expect(mustStop('היא אמרה שהיא רוצה למות')).toBe('crisis');
    expect(mustStop('הוא מאיים עליי')).toBe('violence');
    expect(mustStop('נמאס לי ממך, אתה תמיד מאחר')).toBeNull();
  });
});
