import { useEffect, useRef, useState } from 'react';
import { useLearningPath } from '../store/learningPath';
import { useProgress } from '../store/useProgress';
import { tabLabel } from '../spaces';
import { Icon } from './Icon';

const go = (id: string) => { window.location.hash = id; };

/** Shows where the current screen sits in the chosen path, and what comes next. */
export function PathStrip({ featureId }: { featureId: string }) {
  const { path, doneIn, completeStep, leave } = useLearningPath();
  const index = path?.steps.findIndex((step) => step.featureId === featureId) ?? -1;
  if (!path || index < 0) return null;
  const done = doneIn(path.id);
  const practised = done.includes(featureId);
  const next = path.steps[index + 1];
  return (
    <nav className="path-strip" aria-label={`המסלול: ${path.title}`}>
      <ol>
        {path.steps.map((step, i) => (
          <li key={step.featureId} className={`${i === index ? 'now' : ''} ${done.includes(step.featureId) ? 'done' : ''}`}>
            <button type="button" onClick={() => go(step.featureId)} aria-current={i === index ? 'step' : undefined}>
              <span className="path-dot">{done.includes(step.featureId) ? <Icon name="check" size={14} /> : i + 1}</span>
              <span className="path-name">{tabLabel(step.featureId)}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="path-gain">{path.steps[index].gain}</p>
      <div className="path-actions">
        <button type="button" className={`btn ${practised ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { completeStep(featureId); go(next?.featureId ?? 'home'); }}>
          {next ? `להמשיך הלאה: ${tabLabel(next.featureId)}` : 'לסיים את המסלול'}
        </button>
        <button type="button" className="path-leave" onClick={leave}>לצאת מהמסלול</button>
      </div>
    </nav>
  );
}

/**
 * Below the exercise. A finished exercise marks its step by itself, and the way onward
 * appears where the learner already is, instead of back at the top of the page.
 */
export function PathNext({ featureId }: { featureId: string }) {
  const { path, completeStep } = useLearningPath();
  const { progress } = useProgress();
  const seen = useRef({ featureId, sessions: progress.sessions });
  const [finished, setFinished] = useState<string | null>(null);
  const index = path?.steps.findIndex((step) => step.featureId === featureId) ?? -1;
  useEffect(() => {
    const before = seen.current;
    seen.current = { featureId, sessions: progress.sessions };
    if (before.featureId !== featureId) { setFinished(null); return; }
    if (progress.sessions > before.sessions && index >= 0) { completeStep(featureId); setFinished(featureId); }
  }, [featureId, progress.sessions, index, completeStep]);
  if (!path || index < 0 || finished !== featureId) return null;
  const next = path.steps[index + 1];
  return (
    <aside className="path-next" role="status">
      <p><strong>השלב הושלם.</strong> {next ? next.gain : 'זה היה השלב האחרון במסלול.'}</p>
      <button type="button" className="btn btn-primary" onClick={() => go(next?.featureId ?? 'home')}>{next ? `הלאה: ${tabLabel(next.featureId)}` : 'לראות את המסלול שסיימתם'}</button>
    </aside>
  );
}

/** Sibling screens of the same space. */
export function SpaceTabs({ label, tabs, activeId }: { label: string; tabs: readonly { id: string; label: string }[]; activeId: string }) {
  const nav = useRef<HTMLElement>(null);
  // On a phone the row scrolls sideways; keep the open tab visible.
  useEffect(() => {
    const row = nav.current;
    const open = row?.querySelector<HTMLElement>('[aria-current]');
    if (!row || !open || row.scrollWidth <= row.clientWidth) return;
    const gap = open.getBoundingClientRect().left + open.offsetWidth / 2 - (row.getBoundingClientRect().left + row.clientWidth / 2);
    row.scrollLeft += gap;
  }, [activeId]);
  if (tabs.length < 2) return null;
  return (
    <nav ref={nav} className="space-tabs" aria-label={`בתוך ${label}`}>
      {tabs.map((tab) => (
        <button type="button" key={tab.id} aria-current={tab.id === activeId ? 'page' : undefined} onClick={() => go(tab.id)}>{tab.label}</button>
      ))}
    </nav>
  );
}
