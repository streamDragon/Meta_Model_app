import { describe, expect, it } from 'vitest';
import { content } from '../data/content';
import {
  evaluateLayeredAnswer,
  FULL_LAYERED_XP,
  layeredScoreSummary,
  PARTIAL_LAYERED_XP,
  patternNameHe,
  toLayeredStatement,
} from './violationLayers';

const layeredModal = () => {
  const statement = content.practice_statements.find((s) => s.id === 33);
  if (!statement) throw new Error('statement 33 is required for layered modal tests');
  return statement;
};

describe('evaluateLayeredAnswer', () => {
  it('awards full XP when the surface answer and a hidden distortion are correct', () => {
    const result = evaluateLayeredAnswer(layeredModal(), 'GENERALIZATION', 'DISTORTION');

    expect(result.status).toBe('full');
    expect(result.surfaceCorrect).toBe(true);
    expect(result.hiddenCorrect).toBe(true);
    expect(result.xp).toBe(FULL_LAYERED_XP);
  });

  it('accepts the hidden generalization reading for the same modal sentence', () => {
    const result = evaluateLayeredAnswer(layeredModal(), 'GENERALIZATION', 'GENERALIZATION');

    expect(result.status).toBe('full');
    expect(result.xp).toBe(FULL_LAYERED_XP);
  });

  it('awards partial XP when only the surface answer is correct', () => {
    const result = evaluateLayeredAnswer(layeredModal(), 'GENERALIZATION', 'DELETION');

    expect(result.status).toBe('partial');
    expect(result.surfaceCorrect).toBe(true);
    expect(result.hiddenCorrect).toBe(false);
    expect(result.xp).toBe(PARTIAL_LAYERED_XP);
  });

  it('awards partial XP when only the hidden answer is correct', () => {
    const result = evaluateLayeredAnswer(layeredModal(), 'DELETION', 'DISTORTION');

    expect(result.status).toBe('partial');
    expect(result.surfaceCorrect).toBe(false);
    expect(result.hiddenCorrect).toBe(true);
    expect(result.xp).toBe(PARTIAL_LAYERED_XP);
  });

  it('awards no XP when both layers are wrong', () => {
    const result = evaluateLayeredAnswer(layeredModal(), 'DELETION', 'DELETION');

    expect(result.status).toBe('incorrect');
    expect(result.surfaceCorrect).toBe(false);
    expect(result.hiddenCorrect).toBe(false);
    expect(result.xp).toBe(0);
  });
});

describe('pack layers', () => {
  it('writes every completion, hidden reading, question and note for its own statement', () => {
    const layered = content.practice_statements.map(toLayeredStatement);
    const hidden = layered.flatMap((s) => s.hiddenViolations);
    const columns = {
      completion: layered.map((s) => s.impliedFullTextHe),
      note: layered.map((s) => s.layeringNoteHe),
      implied: hidden.map((l) => l.impliedTextHe),
      question: hidden.map((l) => l.questionHe),
      explanation: hidden.map((l) => l.explanationHe),
    };
    for (const [name, texts] of Object.entries(columns)) {
      expect(texts.every(Boolean), name).toBe(true);
      expect(new Set(texts).size, name).toBe(texts.length);
    }
  });

  it('shows a completion that says more than the statement, and quotes real words as evidence', () => {
    for (const s of content.practice_statements.map(toLayeredStatement)) {
      expect(s.impliedFullTextHe, `${s.id}`).not.toBe(s.statement);
      expect(s.statement, `${s.id}`).toContain(s.surfaceViolation.evidenceHe);
    }
  });
});

describe('patternNameHe', () => {
  it('uses the Hebrew subcategory name for every pack layer', () => {
    for (const statement of content.practice_statements) {
      const layered = toLayeredStatement(statement);
      for (const layer of [layered.surfaceViolation, ...layered.hiddenViolations]) {
        expect(patternNameHe(layer)).toMatch(/[\u0590-\u05FF]/);
      }
    }
  });
});

describe('layeredScoreSummary', () => {
  it('reports partial answers instead of hiding them behind a zero', () => {
    const summary = layeredScoreSummary(0, 9, 10);
    expect(summary.rate).toBe(45);
    expect(summary.labelHe).toBe('0 מלאות · 9 חלקיות');
  });

  it('omits the partial count when there is none', () => {
    expect(layeredScoreSummary(10, 0, 10)).toMatchObject({ rate: 100, labelHe: '10 מלאות' });
  });
});
