import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { useProgress } from '../../store/useProgress';
import { XP_REWARDS } from '../../store/progress';
import { ACTION_WHY, INNER_INVITES, LEVER_CASES, lineFor, sentenceOf, START_ACTION, START_INNER, type LeverCase } from './leverCases';
import {
  actionZone, innerZone, senses, worldFromAction, worldFromInner, worldFromWords,
  type Action, type Inner, type InnerZone, type Notch, type World,
} from './leverEngine';
import { CaseScene } from './CaseScene';
import { wordSceneStage, actionSceneStage, innerSceneStage } from './caseScenes';
import { useWorldSound } from './useWorldSound';
import { OpportunityMap } from '../possibilities/OpportunityMap';
import { leverMapState } from '../possibilities/possibilities';
import './levers.css';

type Mode = 'word' | 'action' | 'inner';

const MODES: readonly { id: Mode; label: string; ask: string }[] = [
  { id: 'word', label: 'המילה', ask: 'הזיזו מילה אחת. מה קרה לעולם שלו?' },
  { id: 'action', label: 'הפעולה שלי', ask: 'אותו אדם, אותו משפט. שנו רק את האופן שבו אתם מגיבים.' },
  { id: 'inner', label: 'התמונה שבפנים', ask: 'עכשיו הפוך: שנו את מה שהוא רואה, שומע ומרגיש. מה זה מזמין מכם?' },
];
const INNER_ZONES: readonly { id: InnerZone; label: string }[] = [
  { id: 'flooded', label: 'הצפה' }, { id: 'pressed', label: 'לחץ' }, { id: 'room', label: 'מרחב' }, { id: 'detached', label: 'ניתוק' },
];

function Lever({ label, from, to, value, onChange, tone, icon, max = 100, valueText, children }: {
  label: string; from?: string; to?: string; value: number; onChange: (value: number) => void;
  tone?: 'see' | 'hear' | 'feel'; icon?: IconName; max?: number; valueText?: string; children?: ReactNode;
}) {
  return (
    <div className={`lever ${tone ? `lever-${tone}` : ''} ${max === 2 ? 'lever-notched' : ''}`}>
      <label>
        <span className="lever-label">{icon && <Icon name={icon} size={18} />}{label}</span>
        <input type="range" min={0} max={max} step={1} value={value} aria-valuetext={valueText}
          style={{ '--fill': `${(value / max) * 100}%` } as React.CSSProperties}
          onChange={(event) => onChange(Number(event.target.value))} />
      </label>
      {from && <div className="lever-ends" aria-hidden="true"><span>{from}</span><span>{to}</span></div>}
      {children}
    </div>
  );
}

function Senses({ world, seeing }: { world: World; seeing: string }) {
  const text = senses(world);
  return (
    <dl className="senses" aria-live="polite">
      <div className="sense sense-see"><dt><Icon name="see" size={18} />רואה</dt><dd>{seeing}</dd></div>
      <div className="sense sense-hear"><dt><Icon name="hear" size={18} />שומע</dt><dd>{text.hear}</dd></div>
      <div className="sense sense-feel"><dt><Icon name="feel" size={18} />מרגיש</dt><dd>{text.feel}</dd></div>
    </dl>
  );
}

function WordConsole({ item, notches, onMove }: { item: LeverCase; notches: readonly Notch[]; onMove: (index: number, notch: Notch) => void }) {
  return (
    <div className="lever-board">
      {item.words.map((word, index) => (
        <Lever key={word.pattern + index} label={word.question} max={2} value={notches[index]} valueText={word.notches[notches[index]]}
          onChange={(value) => onMove(index, value as Notch)}>
          <div className="notches">
            {word.notches.map((text, notch) => (
              <button type="button" key={text} aria-pressed={notches[index] === notch} onClick={() => onMove(index, notch as Notch)}>{text}</button>
            ))}
          </div>
          <p className="lever-pattern">{word.pattern}</p>
        </Lever>
      ))}
    </div>
  );
}

export function LeversLab() {
  const { addXP, recordSession, claim } = useProgress();
  const [mode, setMode] = useState<Mode>('word');
  const [caseIndex, setCaseIndex] = useState(0);
  const [notches, setNotches] = useState<readonly Notch[]>([0, 0, 0]);
  const [action, setAction] = useState<Action>(START_ACTION);
  const [inner, setInner] = useState<Inner>(START_INNER);
  const [seenZones, setSeenZones] = useState<readonly InnerZone[]>(['flooded']);
  const [sound, setSound] = useState(false);
  const item = LEVER_CASES[caseIndex];

  const world = useMemo(() => {
    if (mode === 'word') return worldFromWords(item.words.map((word, i) => ({ kind: word.kind, notch: notches[i] })));
    return mode === 'action' ? worldFromAction(action) : worldFromInner(inner);
  }, [mode, item, notches, action, inner]);
  useWorldSound(world, sound);

  const zone = actionZone(action);
  const inside = innerZone(inner);
  const invite = INNER_INVITES[inside];
  const done = mode === 'word' ? notches.every((n) => n === 2) : mode === 'action' ? zone === 'opening' : seenZones.length === INNER_ZONES.length;

  useEffect(() => {
    if (!done || !claim(`levers:${mode}:${mode === 'inner' ? 'all' : item.id}`)) return;
    addXP(XP_REWARDS.leverComplete);
    recordSession();
  }, [done, mode, item.id, claim, addXP, recordSession]);

  const chooseCase = (index: number) => { setCaseIndex(index); setNotches([0, 0, 0]); setAction(START_ACTION); setInner(START_INNER); };
  const moveInner = (change: Partial<Inner>) => {
    const next = { ...inner, ...change };
    setInner(next);
    const reached = innerZone(next);
    setSeenZones((old) => (old.includes(reached) ? old : [...old, reached]));
  };
  const percent = (value: number) => Math.round(value * 100);
  const spoken = mode === 'word' ? sentenceOf(item, notches) : mode === 'action' ? item.replies[zone] : item.says[inside];
  const stage = mode === 'word' ? wordSceneStage(notches) : mode === 'action' ? actionSceneStage(zone) : innerSceneStage(inside);

  return (
    <div className="levers-lab">
      <header className="levers-head">
        <h2>מזיזים מנוף אחד, והעולם משתנה</h2>
        <div className="segmented" role="group" aria-label="מאיזה צד מתחילים">
          {MODES.map((m) => <button type="button" key={m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</button>)}
        </div>
      </header>
      <p className="levers-ask">{MODES.find((m) => m.id === mode)?.ask}</p>

      <div className="levers-bench">
      <div className="levers-stage">
        <div className="view-tools">
          <div className="case-pick" role="group" aria-label="בחירת אדם">
            {LEVER_CASES.map((c, i) => <button type="button" key={c.id} aria-pressed={i === caseIndex} onClick={() => chooseCase(i)}>{c.person} {c.label}</button>)}
          </div>
          <button type="button" className="sound-pick" aria-pressed={sound} aria-label={sound ? 'להשתיק' : 'לשמוע את זה'} onClick={() => setSound((on) => !on)}>
            <Icon name={sound ? 'sound' : 'mute'} size={18} /><span>{sound ? 'להשתיק' : 'לשמוע את זה'}</span>
          </button>
        </div>
        <div className="levers-view">
          <CaseScene item={item} stage={stage} world={world} />
        </div>
      <OpportunityMap caseId={item.id} state={leverMapState(mode, spoken, world, notches.map(n=>n/2), mode==='inner'&&inside==='detached')} />
        <Senses world={world} seeing={stage === 'fear' ? 'ההשלכות שאני חושש מהן תופסות את התמונה.' : stage === 'event' ? 'מתוך ההכללה מתבלט אירוע שאפשר לבדוק.' : stage === 'detached' ? 'האירוע נראה רחוק, אבל עדיין לא התברר.' : 'האירוע עדיין כאן, ולצידו אפשרות לפעול.'} />
      </div>

      {mode === 'action' && <p className="line-mine"><span>אתם אומרים</span>{lineFor(item, action)}</p>}
      <p className="line-theirs" aria-live="polite"><span>{item.person} {mode === 'action' ? 'עונה' : 'אומר'}</span>{spoken}</p>

      {mode === 'word' && <WordConsole item={item} notches={notches} onMove={(index, notch) => setNotches((old) => old.map((n, i) => (i === index ? notch : n)))} />}

      {mode === 'action' && (
        <div className="lever-board lever-board-four">
          <Lever label="עמדה" from="איתו" to="מאתגר" value={percent(action.stance)} onChange={(v) => setAction({ ...action, stance: v / 100 })} />
          <Lever label="דיוק" from="כללי" to="פרט אחד" value={percent(action.precision)} onChange={(v) => setAction({ ...action, precision: v / 100 })} />
          <Lever label="טון" from="חד" to="רך" value={percent(action.tone)} onChange={(v) => setAction({ ...action, tone: v / 100 })} />
          <Lever label="קצב" from="מהיר" to="איטי" value={percent(action.pace)} onChange={(v) => setAction({ ...action, pace: v / 100 })} />
        </div>
      )}

      {mode === 'inner' && (
        <div className="lever-board lever-board-four">
          <Lever tone="see" icon="see" label="התמונה" from="קטנה ורחוקה" to="ענקית וקרובה" value={percent(inner.picture)} onChange={(v) => moveInner({ picture: v / 100 })} />
          <Lever tone="see" icon="see" label="האור" from="חשוך" to="בהיר" value={percent(inner.light)} onChange={(v) => moveInner({ light: v / 100 })} />
          <Lever tone="hear" icon="hear" label="הקול שבראש" from="לחישה" to="צעקה" value={percent(inner.voice)} onChange={(v) => moveInner({ voice: v / 100 })} />
          <Lever tone="feel" icon="feel" label="המשקל בגוף" from="קל" to="כבד" value={percent(inner.weight)} onChange={(v) => moveInner({ weight: v / 100 })} />
        </div>
      )}

      <section className={`lever-insight ${done ? 'is-done' : ''}`} aria-live="polite">
        {mode === 'word' && (done
          ? <><h3>האירוע לא נמחק. התמונה סביבו השתנתה.</h3><p>התחלנו ב״{sentenceOf(item, [0, 0, 0]).slice(0, -1)}״. עכשיו יש אדם, מעשה וזמן, ולכן יש גם מה לעשות.</p></>
          : <><h3>כל מנוף הוא שאלה</h3><p>המשפט משתנה רק כשהאדם עונה בעצמו. הביאו את שלושת המנופים עד הסוף כדי לראות את התמונה כולה.</p></>)}
        {mode === 'action' && <><h3>{ACTION_WHY[zone].title}</h3><p>{ACTION_WHY[zone].text}</p></>}
        {mode === 'inner' && <>
          <h3>{invite.title}</h3><p>{invite.text}</p>
          <p className="invite-question">{invite.question}</p>
          <button type="button" className="btn btn-primary" onClick={() => { setAction(invite.action); setMode('action'); }}>לראות את התגובה הזאת בפעולה</button>
          <ul className="zone-list" aria-label="מצבים שפגשתם">{INNER_ZONES.map((z) => <li key={z.id} className={seenZones.includes(z.id) ? 'seen' : ''}>{seenZones.includes(z.id) && <Icon name="check" size={15} />}{z.label}</li>)}</ul>
        </>}
        {done && mode === 'word' && <button type="button" className="btn btn-primary" onClick={() => setMode('action')}>עכשיו לשנות את הפעולה שלי</button>}
        {done && mode === 'action' && <button type="button" className="btn btn-primary" onClick={() => setMode('inner')}>ועכשיו מהצד שלו</button>}
      </section>
      </div>
      <p className="levers-note">הדמיה ללימוד: הדמויות בדיוניות והתגובות נכתבו מראש. אדם אמיתי יכול להגיב אחרת, ולכן בודקים איתו.</p>
    </div>
  );
}
