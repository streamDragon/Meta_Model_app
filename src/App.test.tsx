// @vitest-environment jsdom
import { describe, expect, it, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, fireEvent, within, cleanup } from '@testing-library/react';
import App from './App';
import './test/preloadScreens';
import { content } from './data/content';
import { CATEGORY_LABELS } from './lib/trainer';
import { hiddenFamilies } from './lib/violationLayers';
import { SPACES } from './spaces';
import { PATHS } from './data/paths';

beforeAll(() => {
  window.scrollTo = vi.fn();
});

afterEach(() => { cleanup(); window.localStorage.clear(); });

describe('App shell', () => {
  it('renders the brand, every space in the navigation and the home screen', () => {
    render(<App />);
    // Brand appears in both the desktop rail and the mobile topbar.
    expect(screen.getAllByText('Meta Model Gym').length).toBeGreaterThanOrEqual(1);

    const tabs = screen.getByLabelText('מסכי האפליקציה');
    for (const space of SPACES) {
      expect(within(tabs).getByText(space.label)).toBeTruthy();
    }

    expect(screen.getByRole('heading', { name: 'שינוי של מילה אחת משנה את כל התמונה' })).toBeTruthy();
  });

  it('offers four reasons to start and opens the first step of the chosen path', () => {
    window.location.hash = 'home';
    render(<App />);
    for (const path of PATHS) expect(screen.getByRole('button', { name: new RegExp(path.title) })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /כלים למטפל/ }));
    expect(window.location.hash).toBe('#levers-lab');
  });

  it('carries the chosen path across screens and marks steps as done', async () => {
    window.location.hash = 'home';
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /כלים למטפל/ }));
    const strip = await screen.findByRole('navigation', { name: 'המסלול: כלים למטפל' });
    fireEvent.click(within(strip).getByRole('button', { name: /סיימתי, הלאה: פריימינג/ }));
    expect(window.location.hash).toBe('#framing');
    expect(JSON.parse(window.localStorage.getItem('learningPath:v1')!).done.therapist).toEqual(['levers-lab']);
  });

  it('shows sibling screens as tabs of one space', async () => {
    window.location.hash = 'practice';
    render(<App />);
    const tabs = screen.getByRole('navigation', { name: 'בתוך מטה-מודל' });
    fireEvent.click(within(tabs).getByText('מילון התבניות'));
    expect(window.location.hash).toBe('#categories');
  });

  it('shows the five Shfat HaHashpaa sections in course order', () => {
    window.location.hash = 'home';
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /פתחו את מסלול שפת ההשפעה/ }));

    const map = screen.getByTestId('shfat-course-map');
    const sectionTitles = within(map)
      .getAllByRole('heading', { level: 4 })
      .map((node) => node.textContent);

    expect(sectionTitles).toEqual([
      'היפוך המטה-מודל',
      'עמימות, קשב ויחסים',
      'בניית משפטי השפעה',
      'העמקה ומטאפורות',
      'הנחות יסוד בשפה',
    ]);
  });

  it('opens Sleight of Mouth from the same course entrance and same origin', () => {
    window.location.hash = 'home';
    render(<App />);
    const originBefore = window.location.origin;
    const card = screen.getByTestId('course-card-sleight');
    fireEvent.click(within(card).getByRole('button', { name: 'פתחו אימון זריזות לשון' }));
    expect(window.location.hash).toBe('#sleight-workshop');
    expect(window.location.origin).toBe(originBefore);
  });

  it('opens COACH / CRASH as an internal Meta Model route', () => {
    window.location.hash = 'home';
    render(<App />);
    const card = screen.getByTestId('course-card-coach-crash');
    fireEvent.click(within(card).getByRole('button', { name: 'פתחו COACH / CRASH' }));
    expect(window.location.hash).toBe('#coach-crash-gym');
  });

  it('reuses the existing categories route from the Meta Model course card', () => {
    window.location.hash = 'home';
    render(<App />);

    const metaCourse = screen.getByTestId('course-card-meta-model');
    fireEvent.click(within(metaCourse).getByRole('button', { name: 'פתחו מילון' }));

    expect(window.location.hash).toBe('#categories');
  });

  it('navigates between tabs via the registry-driven nav', () => {
    window.location.hash = '';
    render(<App />);
    const tabs = screen.getByLabelText('מסכי האפליקציה');
    fireEvent.click(within(tabs).getByText('מפות עומק'));
    expect(window.location.hash).toBe('#prismlab');
  });

  it('starts a trainer session and shows an MCQ with three options', () => {
    window.location.hash = 'practice';
    render(<App />);
    fireEvent.click(screen.getByText('🎮 התחילו תרגול'));
    expect(document.querySelector('#trainer-mode .question-text')?.textContent).toBeTruthy();
    const options = document.querySelectorAll('.mcq-option');
    expect(options.length).toBe(3);
  });

  it('awards XP through the progress store after a layered correct answer', () => {
    window.localStorage.clear();
    window.location.hash = 'practice';
    render(<App />);
    fireEvent.click(screen.getByText('🎮 התחילו תרגול'));

    // Click the correct option (the trainer marks feedback as "נכון" only
    // when the right family is chosen) — try each option until feedback shows.
    const section = document.getElementById('practice')!;
    const questionText = section.querySelector('.question-text')?.textContent?.trim();
    const statement = content.practice_statements.find((s) => s.statement === questionText);
    expect(statement).toBeTruthy();

    fireEvent.click(within(section).getByLabelText(CATEGORY_LABELS[statement!.category]));
    fireEvent.click(within(section).getByLabelText(CATEGORY_LABELS[hiddenFamilies(statement!)[0]]));
    const stored = JSON.parse(window.localStorage.getItem('userProgress') ?? '{}');
    const feedbackShown = document.querySelector('.feedback-box');
    expect(feedbackShown).toBeTruthy();
    // XP is 10 when correct, 0 when wrong — either way progress was persisted
    // by the store the moment a session interaction happened (correct answer).
    expect(stored.xp).toBe(10);
  });
});
