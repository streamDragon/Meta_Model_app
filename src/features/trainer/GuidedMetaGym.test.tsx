// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ProgressProvider } from '../../store/useProgress';
import { STORAGE_KEY } from '../../store/progress';
import { GUIDED_CASES } from '../../data/guidedCases';
import { GuidedMetaGym } from './GuidedMetaGym';

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

const CORRECT_ANSWERS = [
  'מה בדיוק קשה לך בשאלה?',
  'קשה מדי ביחס למה?',
  'מה אתה מסיק מכך שקשה לך כרגע?',
  /אתה מתקשה להתחיל את סעיף ב׳ לעומת היסטוריה/,
  'איך הקושי להתחיל עכשיו מוכיח שלא תצליח במבחן?',
  'איזו דרך נוספת תוכל לנסות כדי להתחיל?',
];

describe('GuidedMetaGym', () => {
  it('records one completed session and offers onward links on finish', () => {
    render(<ProgressProvider><GuidedMetaGym /></ProgressProvider>);
    for (const answer of CORRECT_ANSWERS) {
      fireEvent.click(screen.getByRole('button', { name: answer }));
      fireEvent.click(screen.getByRole('button', { name: /ממשיכים|עוברים/ }));
    }
    expect(screen.getByText('נפתחו אפשרויות חדשות!')).toBeTruthy();
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    expect(stored.sessions).toBe(1);
    expect(stored.xp).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /אימון שיחה/ }));
    expect(window.location.hash).toBe('#conversation');
    fireEvent.click(screen.getByRole('button', { name: /תרגול זיהוי/ }));
    expect(window.location.hash).toBe('#practice');
  });

  it('expands the opportunity map and changes it on a revealed fact, not an incorrect choice', () => {
    render(<ProgressProvider><GuidedMetaGym /></ProgressProvider>);
    const map=()=>screen.getByRole('button',{name:/מפת מרחב האפשרויות:/});
    const before=map().getAttribute('aria-label');
    fireEvent.click(screen.getByRole('button',{name:'קשה מדי ביחס למה?'}));
    expect(map().getAttribute('aria-label')).toBe(before);
    fireEvent.click(screen.getByRole('button',{name:'נסו שאלה שמקדמת את המשימה'}));
    fireEvent.click(screen.getByRole('button',{name:'מה בדיוק קשה לך בשאלה?'}));
    expect(map().getAttribute('aria-label')).not.toBe(before);
    fireEvent.click(map());
    expect(screen.getByRole('dialog',{name:'מפת מרחב האפשרויות'})).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:/לברר איפה בדיוק נתקעתי/}));
    expect(screen.getByText(/מחיר חיצוני ·/)).toBeTruthy();
    expect(screen.getByText(/מחיר פנימי ·/)).toBeTruthy();
    expect(screen.getByText('מחיר מול הזהות — ״זה מי שאני״')).toBeTruthy();
    expect(screen.getByText('אם הגדרת הזהות מתרחבת')).toBeTruthy();
    expect(screen.getByText('מה משנה את הנגישות?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:'סגירת מפת האפשרויות'}));
    expect(screen.queryByRole('dialog',{name:'מפת מרחב האפשרויות'})).toBeNull();
  });

  it('plays every conversation to its end with its own person', () => {
    render(<ProgressProvider><GuidedMetaGym /></ProgressProvider>);
    for (const item of GUIDED_CASES) {
      fireEvent.click(screen.getByRole('button', { name: `${item.face} ${item.label}` }));
      for (const round of item.rounds) {
        expect(round.choices).toHaveLength(4);
        fireEvent.click(screen.getByRole('button', { name: round.choices[round.correct].text }));
        fireEvent.click(screen.getByRole('button', { name: /ממשיכים|עוברים/ }));
      }
      expect(screen.getByText(item.after)).toBeTruthy();
    }
  });
});
