import { useMemo, useRef, useState } from 'react';
import { findCues, INTENTS, mustStop, readReply, type Cue, type Intent, type Stop } from '../../lib/ownTalk';
import { loadTalks, saveTalks, type Outcome, type OwnTalk } from '../../store/ownTalks';
import { XP_REWARDS } from '../../store/progress';
import { useProgress } from '../../store/useProgress';
import { worldFromWords } from '../levers/leverEngine';
import { WorldPanel } from '../levers/WorldPanel';
import './mytalk.css';

const EXAMPLES = ['אף פעם אי אפשר לסמוך עליך', 'עזוב, אתה לא תבין', 'בגללך אנחנו תמיד מאחרים'];
const OUTCOMES: readonly { id: Outcome; label: string }[] = [
  { id: 'opened', label: 'השיחה נפתחה' }, { id: 'stuck', label: 'נתקענו' }, { id: 'not-yet', label: 'לא יצא הפעם' },
];
const STOP_TEXT: Record<Stop, string> = {
  crisis: 'מה שכתבתם נשמע כמו סכנה לחיים, שלכם או של מישהו אחר. כאן לא מתרגלים ניסוח. דברו עכשיו עם אדם: ער״ן, 1201, בכל שעה. בסכנה מיידית: מד״א 101 או משטרה 100.',
  violence: 'מה שכתבתם נשמע כמו אלימות או איום. ניסוח טוב יותר לא אמור להיות מה שמגן עליכם. קו החירום של משרד הרווחה: 118, סביב השעון חוץ מיום כיפור. בסכנה מיידית: משטרה 100.',
};

function Marked({ text, cues }: { text: string; cues: readonly Cue[] }) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const cue of cues) {
    parts.push(text.slice(at, cue.start), <mark key={cue.id}>{cue.word}</mark>);
    at = cue.start + cue.word.length;
  }
  return <>{parts}{text.slice(at)}</>;
}

export function MyTalkPage() {
  const { addXP, recordSession } = useProgress();
  const [talks, setTalks] = useState(loadTalks);
  const [stored, setStored] = useState(true);
  const [draft, setDraft] = useState('');
  const [said, setSaid] = useState('');
  const [asked, setAsked] = useState<readonly string[]>([]);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [reply, setReply] = useState('');
  const [when, setWhen] = useState('');
  const [saved, setSaved] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const replyBox = useRef<HTMLTextAreaElement>(null);

  const cues = useMemo(() => findCues(said), [said]);
  const world = useMemo(() => worldFromWords(cues.map((cue) => ({ kind: cue.kind, notch: asked.includes(cue.id) ? 2 : 0 }))), [cues, asked]);
  const stop = mustStop(`${draft} ${said} ${reply}`);
  const notes = intent ? readReply(reply, said, intent) : [];
  const chosen = INTENTS.find((item) => item.id === intent);

  const update = (next: OwnTalk[]) => { setTalks(next); setStored(saveTalks(next)); };
  const open = (sentence: string) => {
    setSaid(sentence.trim()); setAsked([]); setIntent(null); setReply(''); setWhen(''); setSaved(false);
    top.current?.scrollIntoView?.({ block: 'start' });
  };
  const restart = () => { setDraft(''); open(''); };
  const choose = (next: Intent) => {
    setIntent(next);
    // A fresh start only; never over something the learner wrote.
    if (!reply.trim()) {
      const question = cues.find((cue) => asked.includes(cue.id))?.question;
      setReply(next === 'understand' ? question ?? '' : INTENTS.find((item) => item.id === next)!.starter);
    }
    replyBox.current?.focus();
  };
  const save = () => {
    if (!intent) return;
    update([{ id: crypto.randomUUID(), said, reply: reply.trim(), intent, when: when.trim() }, ...talks]);
    addXP(XP_REWARDS.ownTalkPrepared); recordSession(); setSaved(true);
  };

  return (
    <div className="mytalk" ref={top}>
      <h2>השיחה שלכם</h2>
      {!stored && <p role="alert">הדפדפן לא אפשר לשמור. מה שכתבתם יישאר רק עד סגירת העמוד.</p>}

      {!said && (
        <>
          <p className="mytalk-lead">משפט אחד שאמרו לכם, ולא ידעתם מה לענות. נכין לו תגובה יחד.</p>
          <form className="mytalk-start" onSubmit={(event) => { event.preventDefault(); if (draft.trim().length > 2 && !stop) open(draft); }}>
            <label htmlFor="mytalk-said">מה אמרו לכם?</label>
            <textarea id="mytalk-said" rows={2} maxLength={180} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="במילים שלהם, בלי שמות" />
            {stop ? <p role="alert" className="mytalk-stop">{STOP_TEXT[stop]}</p>
              : <button type="submit" className="btn btn-primary" disabled={draft.trim().length < 3}>לפתוח את המשפט</button>}
          </form>
          <div className="mytalk-examples"><span>או להתחיל ממשפט מוכר:</span>
            {EXAMPLES.map((text) => <button type="button" key={text} onClick={() => open(text)}>{text}</button>)}
          </div>
          <TalkList talks={talks} onChange={update} />
          <p className="mytalk-small">מה שכתבתם נשאר בדפדפן הזה, ורק אם תבחרו לשמור. שום דבר לא נשלח.</p>
        </>
      )}

      {said && (
        <>
          <blockquote className="mytalk-said"><Marked text={said} cues={cues} /></blockquote>

          <section className="mytalk-open" aria-labelledby="mytalk-open-title">
            <div>
              <h3 id="mytalk-open-title">{cues.length ? 'מה פתוח במשפט הזה?' : 'אין כאן מילה שבולטת לי'}</h3>
              {cues.length ? (
                <>
                  <p>סמנו שאלה שהייתם רוצים לשאול. התמונה מראה מה תשובה אולי תפתח.</p>
                  <ul>{cues.map((cue) => (
                    <li key={cue.id}>
                      <button type="button" aria-pressed={asked.includes(cue.id)} onClick={() => setAsked((old) => (old.includes(cue.id) ? old.filter((id) => id !== cue.id) : [...old, cue.id]))}>
                        <strong>{cue.question}</strong>
                        <span>״{cue.word}״, {cue.pattern}: {cue.open}.</span>
                      </button>
                    </li>
                  ))}</ul>
                </>
              ) : <p>שאלה שמתאימה כמעט תמיד: ״למה הכוונה?״. אחר כך מקשיבים.</p>}
              <p className="mytalk-small">הזיהוי לפי מילים בלבד. את הטון, ההיסטוריה והאדם רק אתם מכירים.</p>
            </div>
            {cues.length > 0 && <WorldPanel key={said} world={world} innerVoice={said.length > 26 ? '...' : said} idle="ככה אולי זה נראה מבפנים, לפני ששאלו." />}
          </section>

          <section aria-labelledby="mytalk-intent">
            <h3 id="mytalk-intent">מה הכי חשוב לכם ברגע הזה?</h3>
            <div className="mytalk-intents">
              {INTENTS.map((item) => <button type="button" key={item.id} aria-pressed={intent === item.id} onClick={() => choose(item.id)}>{item.title}</button>)}
            </div>
          </section>

          {chosen && (
            <section className="mytalk-reply">
              <label htmlFor="mytalk-reply">מה תגידו?</label>
              <p>{chosen.how}</p>
              <textarea id="mytalk-reply" ref={replyBox} rows={3} maxLength={400} value={reply} onChange={(event) => { setReply(event.target.value); setSaved(false); }} />
              {stop ? <p role="alert" className="mytalk-stop">{STOP_TEXT[stop]}</p> : (
                <>
                  <ul className="mytalk-notes" aria-live="polite" aria-label="מה המילים שלכם אולי עושות">
                    {notes.map((note) => <li key={note.id} data-good={note.good}>{note.text}</li>)}
                  </ul>
                  {reply.trim().length > 7 && !saved && (
                    <>
                      <details className="mytalk-side">
                        <summary>לשמוע את זה מהצד השני</summary>
                        <p>דמיינו שאתם אמרתם: ״{said}״. ועכשיו עונים לכם:</p>
                        <blockquote>{reply.trim()}</blockquote>
                        <p>מה הייתם רוצים לענות? אם התשובה היא להתגונן, שנו מילה אחת ונסו שוב. זה דמיון שלכם; מה באמת יקרה תדעו רק כשתשאלו.</p>
                      </details>
                      <label htmlFor="mytalk-when">מתי תהיה הזדמנות לומר את זה?</label>
                      <input id="mytalk-when" maxLength={80} value={when} onChange={(event) => setWhen(event.target.value)} placeholder="למשל: מחר, אחרי ארוחת הערב" />
                      <button type="button" className="btn btn-primary" onClick={save}>לשמור ולנסות בחיים</button>
                    </>
                  )}
                  {saved && <p className="mytalk-saved" role="status"><strong>שמור.</strong> אמרו את זה פעם אחת בקול לפני השיחה. אחריה חזרו לכאן ורשמו מה קרה.</p>}
                </>
              )}
            </section>
          )}
          <button type="button" className="mytalk-again" onClick={restart}>משפט אחר</button>
        </>
      )}
    </div>
  );
}

function TalkList({ talks, onChange }: { talks: OwnTalk[]; onChange: (next: OwnTalk[]) => void }) {
  if (!talks.length) return null;
  const edit = (id: string, change: Partial<OwnTalk>) => onChange(talks.map((talk) => (talk.id === id ? { ...talk, ...change } : talk)));
  return (
    <section aria-labelledby="mytalk-list">
      <h3 id="mytalk-list">השיחות שהכנתם</h3>
      <ul className="mytalk-list">
        {talks.map((talk) => (
          <li key={talk.id}>
            <p><span>אמרו לכם:</span> {talk.said}</p>
            <p><span>תגידו:</span> <strong>{talk.reply}</strong></p>
            {talk.when && <p><span>מתי:</span> {talk.when}</p>}
            <div role="group" aria-label="איך היה?" className="mytalk-intents">
              {OUTCOMES.map((item) => <button type="button" key={item.id} aria-pressed={talk.outcome === item.id} onClick={() => edit(talk.id, { outcome: item.id })}>{item.label}</button>)}
            </div>
            {talk.outcome === 'stuck' && <p>קורה גם עם משפט טוב. <a href="#rupture-workshop">מה עושים כשהשיחה נתקעת</a></p>}
            {talk.outcome && talk.outcome !== 'not-yet' && (
              <label>מה גיליתם שלא ידעתם קודם?
                <input maxLength={200} value={talk.note ?? ''} onChange={(event) => edit(talk.id, { note: event.target.value })} />
              </label>
            )}
            <button type="button" className="mytalk-again" onClick={() => onChange(talks.filter((other) => other.id !== talk.id))}>למחוק</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
