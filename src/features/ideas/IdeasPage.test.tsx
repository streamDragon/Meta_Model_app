// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { EVERYDAY_IDEAS } from '../../data/everydayIdeas';
import { FEATURES } from '../../registry';
import { ideaOfTheDay, loadIdeas } from '../../store/ideasStore';
import { ProgressProvider } from '../../store/useProgress';
import { IdeasPage } from './IdeasPage';

afterEach(() => { cleanup(); localStorage.clear(); });
const click = (name: string | RegExp) => fireEvent.click(screen.getAllByRole('button', { name })[0]);
const xp = () => JSON.parse(localStorage.getItem('userProgress') ?? '{"xp":0}').xp;

describe('everyday ideas data', () => {
  it('gives every idea one uncovering reply, a source, stated limits and a real next screen', () => {
    const screens = new Set(FEATURES.map((feature) => feature.id));
    expect(new Set(EVERYDAY_IDEAS.map((idea) => idea.id)).size).toBe(EVERYDAY_IDEAS.length);
    for (const idea of EVERYDAY_IDEAS) {
      expect(idea.replies.filter((reply) => reply.reveals === 2), idea.id).toHaveLength(1);
      expect(idea.source.url).toMatch(/^https:\/\//);
      expect(idea.limits.length, idea.id).toBeGreaterThan(20);
      expect(screens.has(idea.deeper.featureId), idea.id).toBe(true);
    }
  });
  it('does not let the position give the answer away', () => {
    const at = [0, 1, 2].map((i) => EVERYDAY_IDEAS.filter((idea) => idea.replies[i].reveals === 2).length);
    expect(Math.max(...at)).toBeLessThan(EVERYDAY_IDEAS.length * 0.7);
  });
  it('offers an untried idea each day', () => {
    const tried = Object.fromEntries(EVERYDAY_IDEAS.slice(1).map((idea) => [idea.id, '']));
    expect(ideaOfTheDay({ plan: null, tried }, '2026-12-23').id).toBe(EVERYDAY_IDEAS[0].id);
  });
});

describe('IdeasPage', () => {
  it('goes from a moment to an experiment, survives a reload and pays once', () => {
    const idea = EVERYDAY_IDEAS[0];
    const view = render(<ProgressProvider><IdeasPage /></ProgressProvider>);
    const run = () => {
      const row = screen.getAllByRole('listitem').map((li) => li.querySelector('button')!).find((b) => b.textContent!.includes(idea.moment))!;
      fireEvent.click(row);
      fireEvent.click(screen.getByRole('button', { name: idea.replies[0].text }));
      expect(screen.queryByText(idea.behind)).toBeNull();
      expect(screen.queryByText(idea.idea)).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: idea.replies[1].text }));
      expect(screen.getByText(idea.behind)).toBeTruthy();
      click('זה הניסוי שלי להיום');
    };
    run();
    view.unmount();
    render(<ProgressProvider><IdeasPage /></ProgressProvider>);
    fireEvent.change(screen.getByLabelText(/מה קרה כשניסיתם/), { target: { value: 'היא סיפרה' } });
    const before = xp();
    click('ניסיתי');
    expect(xp() - before).toBe(10);
    expect(loadIdeas()).toEqual({ plan: null, tried: { [idea.id]: 'היא סיפרה' } });
    run();
    click('ניסיתי');
    expect(xp() - before).toBe(10);
  });
  it('ignores damaged storage', () => {
    localStorage.setItem('everydayIdeas:v1', '{"plan":{"ideaId":"x"},"tried":{"y":1}}');
    expect(loadIdeas()).toEqual({ plan: null, tried: {} });
  });
});
