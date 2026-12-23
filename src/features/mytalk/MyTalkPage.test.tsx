// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import '../../test/preloadScreens';
import { loadTalks } from '../../store/ownTalks';

beforeEach(() => { window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); document.body.style.overflow = ''; });
const goTo = (hash: string) => act(() => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')); });

describe('MyTalkPage inside a path', () => {
  it('turns a real sentence into a saved reply, marks the step and offers the way onward', async () => {
    localStorage.setItem('learningPath:v1', JSON.stringify({ activeId: 'communicate', done: {} }));
    window.location.hash = 'my-talk';
    render(<App />);
    fireEvent.change(await screen.findByLabelText('מה אמרו לכם?'), { target: { value: 'את תמיד שוכחת אותי' } });
    fireEvent.click(screen.getByRole('button', { name: 'לפתוח את המשפט' }));
    fireEvent.click(screen.getByRole('button', { name: /מתי זה קרה בפעם האחרונה/ }));
    expect(screen.queryByText(/השלב הושלם/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'להבין' }));
    const box = screen.getByLabelText('מה תגידו?') as HTMLTextAreaElement;
    expect(box.value).toBe('מתי זה קרה בפעם האחרונה?');
    expect(loadTalks()).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'לשמור ולנסות בחיים' }));
    expect(loadTalks()[0]).toMatchObject({ said: 'את תמיד שוכחת אותי', intent: 'understand' });
    expect(screen.getByText(/השלב הושלם/)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('learningPath:v1')!).done.communicate).toEqual(['my-talk']);
    fireEvent.click(screen.getByRole('button', { name: 'משפט אחר' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'איך היה?' })).getByRole('button', { name: 'השיחה נפתחה' }));
    expect(loadTalks()[0].outcome).toBe('opened');
  });

  it('stops instead of polishing a sentence about danger', async () => {
    window.location.hash = 'my-talk';
    render(<App />);
    fireEvent.change(await screen.findByLabelText('מה אמרו לכם?'), { target: { value: 'אני רוצה למות' } });
    expect(screen.getByRole('alert').textContent).toContain('1201');
    expect(screen.queryByRole('button', { name: 'לפתוח את המשפט' })).toBeNull();
  });
});

describe('leaving the double bind screen', () => {
  it('takes its introduction dialog along', async () => {
    window.location.hash = 'bridge';
    render(<App />);
    expect(await screen.findByRole('dialog', { name: 'התמודדות עם Double Bind' })).toBeTruthy();
    goTo('home');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
