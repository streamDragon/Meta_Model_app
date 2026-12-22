// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import frame from '../../../js/app-frame.js?raw';
import page from './LegacyToolsPage.tsx?raw';
import { normalizeProgress } from '../../store/progress';

const pages = import.meta.glob<string>(['../../../*.html', '../../../lab/*/index.html'], { query: '?raw', import: 'default', eager: true });
const html = (href: string) => pages[`../../../${href.endsWith('/') ? `${href}index.html` : href}`];
const hrefs = [...page.matchAll(/href: '([^']+)'/g)].map((m) => m[1]);

afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

describe('standalone tools', () => {
  it('all load the shared frame with a tool it knows, and none of the old layers', () => {
    expect(hrefs).toHaveLength(12);
    for (const href of hrefs) {
      const source = html(href);
      const key = source?.match(/js\/app-frame\.js" data-tool="([^"]+)"/)?.[1];
      expect(key, href).toBeTruthy();
      expect(frame).toMatch(new RegExp(`\\n    ${key}: \\[`));
      expect(source).not.toMatch(/trainer-shell-nav\.js|tool-guide\.js|product-guidance\.js|gamification\.js/);
    }
  });

  it('adds XP to the progress record the app reads', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 22, 0, 30) });
    localStorage.setItem('userProgress', JSON.stringify({ xp: 40, streak: 2, sessions: 3, badges: [], lastSessionDate: '2026-12-21' }));
    const script = document.createElement('script');
    Object.defineProperty(script, 'src', { value: 'http://localhost/js/app-frame.js' });
    script.dataset.tool = 'triples';
    Object.defineProperty(document, 'currentScript', { value: script, configurable: true });
    new Function(frame)();
    const tools = (window as unknown as { MetaGamification: { addXP: (n: number) => void } }).MetaGamification;
    tools.addXP(10);
    tools.addXP(5);
    const saved = normalizeProgress(JSON.parse(localStorage.getItem('userProgress')!));
    expect(saved).toMatchObject({ xp: 55, streak: 3, sessions: 3, lastSessionDate: '2026-12-22' });
  });
});
