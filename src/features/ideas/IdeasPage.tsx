import { useEffect, useRef, useState } from 'react';
import { EVERYDAY_IDEAS, IDEA_GROUPS, STRENGTH_LABEL, type EverydayIdea } from '../../data/everydayIdeas';
import { isoDay } from '../../lib/dailySet';
import { ideaOfTheDay, loadIdeas, saveIdeas, type IdeasState } from '../../store/ideasStore';
import { XP_REWARDS } from '../../store/progress';
import { useProgress } from '../../store/useProgress';
import './ideas.css';

const find = (id: string | null) => EVERYDAY_IDEAS.find((idea) => idea.id === id) ?? null;

export function IdeasPage() {
  const [state, setState] = useState(loadIdeas);
  const [stored, setStored] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const { addXP, recordSession } = useProgress();
  const update = (next: IdeasState) => { setState(next); setStored(saveIdeas(next)); };
  const show = (id: string | null) => { setOpenId(id); top.current?.scrollIntoView?.({ block: 'start' }); };
  const open = find(openId);
  const today = ideaOfTheDay(state, isoDay());

  const finish = (note: string) => {
    if (!state.plan) return;
    const { ideaId } = state.plan;
    // Trying the same idea again is welcome, but it is counted once.
    if (!(ideaId in state.tried)) { addXP(XP_REWARDS.ideaTried); recordSession(); }
    update({ plan: null, tried: { ...state.tried, [ideaId]: note.trim() } });
  };

  return (
    <div className="ideas" ref={top}>
      {!stored && <p role="alert">הדפדפן לא אפשר לשמור. הניסוי יישאר רק עד סגירת העמוד.</p>}
      {open ? (
        <IdeaView key={open.id} idea={open} note={state.tried[open.id]} onBack={() => show(null)}
          onPlan={(when, then) => { update({ ...state, plan: { ideaId: open.id, when, then } }); show(null); }} />
      ) : (
        <>
          <h2>רעיונות ליומיום</h2>
          <p className="ideas-lead">בוחרים רגע מוכר, רואים מה כל תגובה מגלה, ולוקחים ניסוי אחד להיום.</p>
          {state.plan
            ? <PlanCard state={state} onDone={finish} onDrop={() => update({ ...state, plan: null })} />
            : <button type="button" className="ideas-today" onClick={() => show(today.id)}>
                <span>הרגע של היום</span><strong>{today.moment}</strong><q>{today.said}</q>
              </button>}
          {IDEA_GROUPS.map((group) => (
            <section key={group.id} aria-labelledby={`ideas-${group.id}`}>
              <h3 id={`ideas-${group.id}`}>{group.title}</h3>
              <p className="ideas-hint">{group.hint}</p>
              <ul className="ideas-list">
                {EVERYDAY_IDEAS.filter((idea) => idea.group === group.id).map((idea) => (
                  <li key={idea.id}>
                    <button type="button" onClick={() => show(idea.id)}>
                      <strong>{idea.moment}</strong><q>{idea.said}</q>
                      {idea.id in state.tried && <span className="ideas-tried">ניסיתם</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function PlanCard({ state, onDone, onDrop }: { state: IdeasState; onDone: (note: string) => void; onDrop: () => void }) {
  const [note, setNote] = useState('');
  const plan = state.plan!;
  return (
    <section className="ideas-plan" aria-labelledby="ideas-plan-title">
      <h3 id="ideas-plan-title">הניסוי שלכם להיום</h3>
      <p className="ideas-plan-text"><b>אם</b> {plan.when}, <b>אז</b> {plan.then}.</p>
      <label>מה קרה כשניסיתם? (לא חובה)
        <textarea rows={2} maxLength={400} value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <p className="ideas-hint">נשמר רק בדפדפן שלכם. בלי שמות ופרטים מזהים.</p>
      <div className="ideas-actions">
        <button type="button" className="btn btn-primary" onClick={() => onDone(note)}>ניסיתי</button>
        <button type="button" className="btn btn-secondary" onClick={onDrop}>לבחור רגע אחר</button>
      </div>
    </section>
  );
}

function IdeaView({ idea, note, onBack, onPlan }: { idea: EverydayIdea; note?: string; onBack: () => void; onPlan: (when: string, then: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [found, setFound] = useState(false);
  const [when, setWhen] = useState(idea.plan.when);
  const [then, setThen] = useState(idea.plan.then);
  const scene = useRef<HTMLDivElement>(null);
  const reply = picked === null ? null : idea.replies[picked];
  const reveals = reply?.reveals ?? 0;
  useEffect(() => { if (reply) scene.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); }, [reply]);

  const pick = (index: number) => {
    setPicked(index);
    if (idea.replies[index].reveals === 2) setFound(true);
  };

  return (
    <article className="idea">
      <button type="button" className="idea-back" onClick={onBack}>כל הרגעים</button>
      <h2>{idea.moment}</h2>

      <div className="idea-scene" data-reveals={reveals} ref={scene}>
        <p className="idea-who">{idea.who}</p>
        <blockquote>{idea.said}</blockquote>
        <div className="idea-behind">
          <span>מה לא נאמר</span>
          <p role="status">{reveals === 2 ? idea.behind : reveals === 1 ? 'משהו כבר זז, ועדיין לא ברור.' : 'עוד לא יודעים.'}</p>
        </div>
      </div>

      <section aria-labelledby="idea-ask">
        <h3 id="idea-ask">{idea.ask}</h3>
        <div className="idea-replies">
          {idea.replies.map((item, index) => (
            <button type="button" key={item.text} aria-pressed={picked === index} onClick={() => pick(index)}>{item.text}</button>
          ))}
        </div>
        {reply && <p className="idea-why" role="status">{reply.why}{reply.reveals < 2 && !found && ' נסו תגובה אחרת.'}</p>}
      </section>

      {found && (
        <>
          <section className="idea-explain">
            <h3>{idea.idea}</h3>
            <p className="ideas-hint">{idea.thinker}</p>
            <p>{idea.explain}</p>
            {idea.group === 'ai' && <p className="ideas-hint">כתב: Claude, מודל ה־AI של אנתרופיק שעזר לבנות את האפליקציה.</p>}
            <div className="idea-limits">
              <strong data-strength={idea.strength}>{STRENGTH_LABEL[idea.strength]}</strong>
              <p>{idea.limits}</p>
              <a href={idea.source.url} target="_blank" rel="noreferrer noopener">{idea.source.label}</a>
            </div>
          </section>

          <form className="idea-plan" onSubmit={(event) => { event.preventDefault(); if (when.trim() && then.trim()) onPlan(when.trim(), then.trim()); }}>
            <h3>לקחת ניסוי להיום</h3>
            <label>אם<input value={when} maxLength={120} required onChange={(event) => setWhen(event.target.value)} /></label>
            <label>אז<input value={then} maxLength={120} required onChange={(event) => setThen(event.target.value)} /></label>
            <div className="ideas-actions">
              <button type="submit" className="btn btn-primary">זה הניסוי שלי להיום</button>
              <a className="btn btn-secondary" href={`#${idea.deeper.featureId}`}>להעמיק: {idea.deeper.label}</a>
            </div>
          </form>
        </>
      )}
      {note && <p className="idea-note"><strong>בפעם הקודמת כתבתם:</strong> {note}</p>}
    </article>
  );
}
