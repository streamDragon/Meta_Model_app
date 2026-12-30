// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ProgressProvider } from '../../store/useProgress';
import { LeversLab } from './LeversLab';
import { LEVER_CASES } from './leverCases';
import { CASE_STORIES } from './caseScenes';

afterEach(() => { cleanup(); window.localStorage.clear(); });
const xp = () => JSON.parse(window.localStorage.getItem('userProgress') ?? '{}').xp ?? 0;
const open = () => render(<ProgressProvider><LeversLab /></ProgressProvider>);

describe('levers lab', () => {
  it('changes the sentence and the described world word by word, and pays once', () => {
    open();
    expect(screen.getByText('אף אחד לא סופר אותי אף פעם.')).toBeTruthy();
    expect(screen.getByRole('img', { name: /מה אני חושש שיקרה/ })).toBeTruthy();
    for (const word of ['המנהל שלי', 'לא ענה על שתי ההודעות שלי', 'השבוע']) fireEvent.click(screen.getByRole('button', { name: word }));
    expect(screen.getByText('המנהל שלי לא ענה על שתי ההודעות שלי השבוע.')).toBeTruthy();
    expect(screen.getByRole('img', { name: /צעד מעשי שאפשר לנסות/ })).toBeTruthy();
    expect(xp()).toBe(10);
    fireEvent.click(screen.getByRole('button', { name: 'אף פעם' }));
    fireEvent.click(screen.getByRole('button', { name: 'השבוע' }));
    expect(xp()).toBe(10);
  });

  it('uses the correct fear, event and next step for all six cases', () => {
    open();
    for (const item of LEVER_CASES) {
      fireEvent.click(screen.getByRole('button', { name: item.person + ' ' + item.label }));
      const picture = () => screen.getByRole('img');
      expect(picture().getAttribute('aria-label')).toContain(CASE_STORIES[item.id].fear);
      let active = picture().querySelector('img.is-active');
      expect(active?.getAttribute('src')).toContain(item.id + '-fear.webp');
      fireEvent.click(screen.getByRole('button', { name: item.words[0].notches[1] }));
      expect(picture().getAttribute('aria-label')).toContain(CASE_STORIES[item.id].event);
      active = picture().querySelector('img.is-active');
      expect(active?.getAttribute('src')).toContain(item.id + '-event.webp');
      for (const word of item.words) fireEvent.click(screen.getByRole('button', { name: word.notches[2] }));
      expect(picture().getAttribute('aria-label')).toContain(CASE_STORIES[item.id].step);
      active = picture().querySelector('img.is-active');
      expect(active?.getAttribute('src')).toContain(item.id + '-step.webp');
    }
  });

  it('treats detachment as distinct from taking a practical step', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'התמונה שבפנים' }));
    for (const name of ['התמונה', 'הקול שבראש', 'המשקל בגוף']) {
      fireEvent.change(screen.getByRole('slider', { name }), { target: { value: 0 } });
    }
    expect(screen.getByRole('img', { name: /ריחוק — לא בהכרח פתרון/ })).toBeTruthy();
    expect(screen.getByRole('img').querySelector('img.is-active')?.getAttribute('src')).toContain('work-event.webp');
  });

  it('answers according to how the listener responds', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'הפעולה שלי' }));
    expect(screen.getByText('עזוב. גם אתה לא מבין.')).toBeTruthy();
    for (const [name, value] of [['עמדה', 70], ['דיוק', 90], ['טון', 90], ['קצב', 90]] as const) {
      fireEvent.change(screen.getByRole('slider', { name }), { target: { value } });
    }
    expect(screen.getByRole('heading', { name: 'התמונה נפתחת' })).toBeTruthy();
    expect(screen.getByRole('img', { name: /צעד מעשי שאפשר לנסות/ })).toBeTruthy();
  });

  it('works from the inner picture back to a suggested action', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'התמונה שבפנים' }));
    fireEvent.change(screen.getByRole('slider', { name: 'התמונה' }), { target: { value: 20 } });
    fireEvent.change(screen.getByRole('slider', { name: 'הקול שבראש' }), { target: { value: 30 } });
    fireEvent.change(screen.getByRole('slider', { name: 'המשקל בגוף' }), { target: { value: 30 } });
    expect(screen.getByRole('heading', { name: 'מרחב: אפשר לאתגר' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'לראות את התגובה הזאת בפעולה' }));
    expect(screen.getByRole('heading', { name: 'התמונה נפתחת' })).toBeTruthy();
  });
});
