import { PATHS, type LearningPath } from '../../data/paths';
import { Icon } from '../../components/Icon';
import { nextStep, useLearningPath } from '../../store/learningPath';
import { tabLabel } from '../../spaces';

const go = (id: string) => { window.location.hash = id; };

function Steps({ path, done }: { path: LearningPath; done: readonly string[] }) {
  const next = nextStep(path, done);
  return (
    <ol className="path-steps">
      {path.steps.map((step, i) => (
        <li key={step.featureId} className={done.includes(step.featureId) ? 'done' : step === next ? 'now' : ''}>
          <button type="button" onClick={() => go(step.featureId)}>
            <span className="path-dot">{done.includes(step.featureId) ? <Icon name="check" size={14} /> : i + 1}</span>
            <span><strong>{tabLabel(step.featureId)}</strong><small>{step.gain}</small></span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function PathChooser() {
  const { path, doneIn, choose, leave } = useLearningPath();
  if (path) {
    const done = doneIn(path.id);
    const next = nextStep(path, done);
    return (
      <section className="path-current" aria-labelledby="path-title">
        <div className="path-current-head">
          <div><h2 id="path-title">המסלול שלכם: {path.title}</h2><p>{done.length} מתוך {path.steps.length} שלבים. כל שלב נשען על הקודם.</p></div>
          <div className="path-current-actions">
            {next
              ? <button type="button" className="btn btn-primary" onClick={() => go(next.featureId)}>{done.length ? 'להמשיך' : 'להתחיל'}: {tabLabel(next.featureId)}</button>
              : <strong>סיימתם את המסלול. אפשר לבחור מסלול נוסף.</strong>}
            <button type="button" className="path-leave" onClick={leave}>להחליף מסלול</button>
          </div>
        </div>
        <Steps path={path} done={done} />
      </section>
    );
  }
  return (
    <section aria-labelledby="path-title">
      <h2 id="path-title" className="home-title">מה הביא אתכם לכאן?</h2>
      <div className="path-grid">
        {PATHS.map((p) => (
          <button type="button" key={p.id} className={`path-door path-door-${p.id}`} onClick={() => { choose(p.id); go(nextStep(p, doneIn(p.id))?.featureId ?? p.steps[0].featureId); }}>
            <Icon name={p.icon} size={30} />
            <strong>{p.title}</strong>
            <span>{p.who}</span>
            <small>{p.steps.map((s) => tabLabel(s.featureId)).join(', ')}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
