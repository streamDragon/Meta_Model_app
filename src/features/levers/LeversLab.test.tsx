// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ProgressProvider } from '../../store/useProgress';
import { LeversLab } from './LeversLab';

afterEach(() => { cleanup(); window.localStorage.clear(); });
const xp = () => JSON.parse(window.localStorage.getItem('userProgress') ?? '{}').xp ?? 0;
const open = () => render(<ProgressProvider><LeversLab /></ProgressProvider>);

describe('levers lab', () => {
  it('changes the sentence and the described world word by word, and pays once', () => {
    open();
    expect(screen.getByText('אף אחד לא סופר אותי אף פעם.')).toBeTruthy();
    expect(screen.getByRole('img', { name: /כולם עם הגב אליי/ })).toBeTruthy();
    for (const word of ['המנהל שלי', 'לא ענה על שתי ההודעות שלי', 'השבוע']) fireEvent.click(screen.getByRole('button', { name: word }));
    expect(screen.getByText('המנהל שלי לא ענה על שתי ההודעות שלי השבוע.')).toBeTruthy();
    expect(screen.getByRole('img', { name: /אפשר לראות פנים/ })).toBeTruthy();
    expect(xp()).toBe(10);
    fireEvent.click(screen.getByRole('button', { name: 'אף פעם' }));
    fireEvent.click(screen.getByRole('button', { name: 'השבוע' }));
    expect(xp()).toBe(10);
  });

  it('answers according to how the listener responds', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'הפעולה שלי' }));
    expect(screen.getByText('עזוב. גם אתה לא מבין.')).toBeTruthy();
    for (const [name, value] of [['עמדה', 70], ['דיוק', 90], ['טון', 90], ['קצב', 90]] as const) {
      fireEvent.change(screen.getByRole('slider', { name }), { target: { value } });
    }
    expect(screen.getByRole('heading', { name: 'התמונה נפתחת' })).toBeTruthy();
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
