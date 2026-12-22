// @vitest-environment jsdom
// End-to-end user flows (Phase 6 QA): every lab's happy path, with special
// attention to the XP economy that was broken in the legacy app (audit B1).
import { afterEach, beforeEach, describe, expect, it, vi, beforeAll } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import './test/preloadScreens';
import { content } from './data/content';
import { CATEGORY_LABELS } from './lib/trainer';
import { hiddenFamilies } from './lib/violationLayers';
import type { ViolationFamily } from './types';

beforeAll(() => {
  window.scrollTo = vi.fn();
});

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = '';
  setMobileViewport(false);
});

afterEach(cleanup);

function storedProgress() {
  return JSON.parse(window.localStorage.getItem('userProgress') ?? '{}');
}

function setMobileViewport(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('Blueprint flow', () => {
  it('completes all four steps and awards +20 XP exactly once', () => {
    window.location.hash = 'blueprint';
    render(<App />);
    const section = document.getElementById('blueprint')!;

    // Step 1: pick an action
    const actionSelect = within(section).getByLabelText('בחירת פעולה') as HTMLSelectElement;
    const actionValue = actionSelect.options[1].value;
    fireEvent.change(actionSelect, { target: { value: actionValue } });
    fireEvent.click(within(section).getByText('המשיכו להגדרת הצעד'));

    // Step 2: fill the two required wizard fields (all selects are in the DOM)
    const successSelect = within(section).getByLabelText('תוצאה') as HTMLSelectElement;
    fireEvent.change(successSelect, { target: { value: successSelect.options[1].value } });
    const firstStepSelect = within(section).getByLabelText('צעד ראשון') as HTMLSelectElement;
    fireEvent.change(firstStepSelect, { target: { value: firstStepSelect.options[1].value } });
    const timeSelect = within(section).getByLabelText('זמן') as HTMLSelectElement;
    fireEvent.change(timeSelect, { target: { value: timeSelect.options[1].value } });
    fireEvent.click(within(section).getByText('המשיכו לבדיקת חסמים'));

    // Step 3: who expects
    fireEvent.change(within(section).getByLabelText(/מי מצפה/), {
      target: { value: 'self' },
    });
    fireEvent.click(within(section).getByText('הציגו את התוכנית'));

    // Step 4 reached: final plan visible, XP awarded once
    expect(within(section).getByText('התוכנית שלי')).toBeTruthy();
    expect(storedProgress().xp).toBe(20);
    expect(storedProgress().sessions).toBe(1);

    // Empty optional fields are not shown as empty boxes; save button is Hebrew.
    const plan = section.querySelector('.final-blueprint-display') as HTMLElement;
    expect(within(plan).queryByText('צעד אחרון')).toBeNull();
    expect(within(plan).queryByText('שלבי ביניים')).toBeNull();
    expect(within(plan).queryByText('תנאים מקדימים')).toBeNull();
    expect(within(plan).queryByText('נקודת תקיעה')).toBeNull();
    expect(within(plan).getByText('צעד ראשון')).toBeTruthy();
    expect(within(section).getByRole('button', { name: /שמירה לקובץ/ })).toBeTruthy();
    expect(within(section).queryByText(/ייצאו JSON/)).toBeNull();
  });

  it('blocks step 2 without an action and shows a toast instead of alert', () => {
    window.location.hash = 'blueprint';
    render(<App />);
    const section = document.getElementById('blueprint')!;
    fireEvent.click(within(section).getByText('המשיכו להגדרת הצעד'));
    expect(screen.getByRole('status').textContent).toContain('בחרו פעולה');
    expect(storedProgress().xp ?? 0).toBe(0);
  });
});

describe('Prism Lab flow', () => {
  it('maps a prism, shows a pivot recommendation, saves the session, awards +15 XP', () => {
    window.location.hash = 'prismlab';
    render(<App />);
    const section = document.getElementById('prismlab')!;

    fireEvent.click(within(section).getAllByText('בחרו פריזמה')[0]);
    expect((within(section).getByText('בחרו נקודת התחלה') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(within(section).getByText('טענו דוגמה לתרגול'));
    const layer = within(section).getAllByRole('combobox')[0] as HTMLSelectElement;
    fireEvent.change(layer, { target: { value: layer.options[1].value } });
    fireEvent.click(within(section).getByText('בחרו נקודת התחלה'));
    expect(window.localStorage.getItem('prism_sessions')).toBeNull();
    fireEvent.click(within(section).getByText('שמרו את המפה בדפדפן'));

    expect(within(section).getByText('נקודת התחלה לבדיקה')).toBeTruthy();
    expect(storedProgress().xp).toBe(15);
    const sessions = JSON.parse(window.localStorage.getItem('prism_sessions') ?? '[]');
    expect(sessions).toHaveLength(1);
    expect(sessions[0].recommendation.pivot).toBeTruthy();
  });
});

describe('Values Lab flow', () => {
  it('starts from a prepared scenario without typing, card authoring, or JSON export', () => {
    window.location.hash = 'valueslab';
    render(<App />);
    const section = document.getElementById('valueslab')!;

    expect(within(section).queryByLabelText('משפט פתיחה')).toBeNull();

    fireEvent.click(within(section).getByRole('button', { name: /אוכל/ }));
    expect(within(section).getByRole('heading', { level: 3 }).textContent).toContain('לאכול');
    expect(within(section).queryByText('＋ הוסיפו ערך / אילוץ')).toBeNull();
    expect(within(section).queryByText(/ייצאו JSON/)).toBeNull();

    fireEvent.click(within(section).getByText('בדקו את המפה'));
    expect(storedProgress().xp).toBe(15);
    expect(storedProgress().sessions).toBe(1);

    // session auto-saved under the legacy key
    const saved = JSON.parse(window.localStorage.getItem('vcl_sessions') ?? '[]');
    expect(saved).toHaveLength(1);
    expect(saved[0].constraints.length).toBeGreaterThan(1);
  });

  it('uses a closed mobile card stack with no free-form add or edit actions', () => {
    setMobileViewport(true);
    window.location.hash = 'valueslab';
    render(<App />);
    const section = document.getElementById('valueslab')!;

    fireEvent.click(within(section).getByRole('button', { name: /להשתנות בלי לאבד את עצמי/ }));

    expect(within(section).getByText(/כרטיס 1 מתוך/)).toBeTruthy();
    expect(within(section).getByText('הבא')).toBeTruthy();
    expect(within(section).queryByText('＋ הוסיפו ערך / אילוץ')).toBeNull();
    expect(within(section).queryByText(/ערכו/)).toBeNull();
    expect(within(section).queryByLabelText('מחקו התנגשות')).toBeNull();
  });
});

describe('Categories → Trainer bridge', () => {
  it('launches a filtered trainer session from a category card', async () => {
    window.location.hash = 'categories';
    render(<App />);
    const section = document.getElementById('categories')!;

    fireEvent.click(within(section).getAllByText('תרגלו קטגוריה זו')[0]);

    expect(window.location.hash).toBe('#practice');
    // jsdom dispatches hashchange asynchronously; the practice tab mounts then
    await waitFor(() => {
      const trainer = document.getElementById('practice');
      expect(trainer?.querySelector('#trainer-mode')).toBeTruthy();
    });
    const questionText = document.querySelector('#practice .question-text');
    expect(questionText?.textContent?.length).toBeGreaterThan(0);
  });
});

describe('Layered Trainer flow', () => {
  it('asks for the surface layer, then the hidden layer, and awards partial XP', () => {
    window.location.hash = 'practice';
    render(<App />);
    const section = document.getElementById('practice')!;

    fireEvent.click(section.querySelector('#start-trainer-btn') as HTMLButtonElement);

    expect(within(section.querySelector('.layer-step-card') as HTMLElement).getByText('מצאו את ההפרה העיקרית')).toBeTruthy();
    const questionText = section.querySelector('.question-text')?.textContent?.trim();
    const statement = content.practice_statements.find((s) => s.statement === questionText);
    expect(statement).toBeTruthy();

    fireEvent.click(within(section).getByLabelText(CATEGORY_LABELS[statement!.category]));

    expect(within(section.querySelector('.layer-step-card') as HTMLElement).getByText('מצאו את ההפרה המסתתרת')).toBeTruthy();
    const wrongHidden = (['DELETION', 'DISTORTION', 'GENERALIZATION'] as ViolationFamily[]).find(
      (family) => !hiddenFamilies(statement!).includes(family),
    );
    expect(wrongHidden).toBeTruthy();

    fireEvent.click(within(section).getByLabelText(CATEGORY_LABELS[wrongHidden!]));

    expect(within(section).getByText(/חצי תשובה/)).toBeTruthy();
    expect(storedProgress().xp).toBe(5);
  });
});

describe('Rupture workshop reward', () => {
  it('pays once per scenario even after leaving and reopening the workshop', () => {
    window.location.hash = 'rupture-workshop';
    render(<App />);
    const section = document.getElementById('rupture-workshop')!;
    const finish = () => {
      fireEvent.click(section.querySelector('.som-rupture-options button')!);
      fireEvent.click(within(section).getByRole('button', { name: 'לבדוק אם מתאים להמשיך' }));
    };
    finish();
    expect(storedProgress().xp).toBe(10);
    const tabs = section.querySelectorAll<HTMLButtonElement>('.som-rupture-case-tabs button');
    fireEvent.click(tabs[1]);
    fireEvent.click(tabs[0]);
    finish();
    expect(storedProgress().xp).toBe(10);
  });
});

describe('Beliefs & Reality Lab flow', () => {
  it('opens the CBT lab, analyzes a thought map, saves it, and awards XP', () => {
    window.location.hash = 'beliefs-reality-lab';
    render(<App />);
    const section = document.getElementById('beliefs-reality-lab')!;

    expect(section).toBeTruthy();
    expect(within(section).getByText('מעבדת אמונות ומציאות')).toBeTruthy();

    const thoughtInput = within(section).getByLabelText('משפט שתפס אתכם') as HTMLTextAreaElement;
    fireEvent.change(thoughtInput, {
      target: { value: 'אני חייב לעשות מה שכולם אומרים.' },
    });
    fireEvent.click(within(section).getByText('פתחו למפת מחשבה'));

    expect(within(section).getByText("חייב / לא יכול")).toBeTruthy();
    expect(within(section).getByText(/מי זה "כולם"/)).toBeTruthy();

    fireEvent.click(within(section).getByText('שמרו מפת מחשבה'));
    expect(storedProgress().xp).toBeGreaterThanOrEqual(12);
    expect(JSON.parse(window.localStorage.getItem('cbtSessions') ?? '[]')).toHaveLength(1);
  });
});
