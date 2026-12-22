import { useEffect, useState, type FormEvent } from 'react';
import { lastScreen } from '../../lib/lastScreen';
import { SPACES } from '../../spaces';
import { SharePanel } from './SharePanel';
import './feedback.css';

export const FORM_LINK = 'https://docs.google.com/forms/d/e/1FAIpQLSdQu2qXrR6nBS5HfeNVNPd6G_kpjGfN7AHTVtbEQrC3sRklLg/viewform';
const WHO = ['מתרגל/ת NLP', 'מטפל/ת או מאמן/ת', 'רוצה לדבר טוב יותר', 'מתעניין/ת בתיאוריה'];
const SCREENS = SPACES.filter((space) => space.id !== 'about')
  .flatMap((space) => space.tabs.map((tab) => (space.tabs.length > 1 ? `${space.label}: ${tab.label}` : space.label)));
const EMPTY = { who: '', screen: '', worked: '', stuck: '', contact: '', website: '' };
type Status = 'idle' | 'sending' | 'sent' | 'failed';

export function FeedbackPage() {
  const [form, setForm] = useState(() => ({ ...EMPTY, screen: lastScreen() }));
  const [status, setStatus] = useState<Status>('idle');
  const [missing, setMissing] = useState(false);
  const set = (key: keyof typeof EMPTY, value: string) => setForm((old) => ({ ...old, [key]: value }));

  // The screen stays mounted between visits; follow the person until they start writing.
  useEffect(() => {
    const onArrive = () => {
      if (window.location.hash !== '#feedback') return;
      setStatus((old) => (old === 'sent' ? 'idle' : old));
      setForm((old) => (old.worked || old.stuck ? old : { ...old, screen: lastScreen() }));
    };
    window.addEventListener('hashchange', onArrive);
    return () => window.removeEventListener('hashchange', onArrive);
  }, []);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.worked.trim() && !form.stuck.trim()) { setMissing(true); return; }
    setMissing(false);
    setStatus('sending');
    try {
      const reply = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!reply.ok || (await reply.json())?.sent !== true) throw new Error('not sent');
      setForm(EMPTY);
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  };

  const screens = form.screen && !SCREENS.includes(form.screen) ? [form.screen, ...SCREENS] : SCREENS;
  return (
    <div className="feedback-page">
      <section className="feedback-main" aria-labelledby="feedback-title">
        <h1 id="feedback-title">מה עבד לכם, ואיפה נתקעתם?</h1>
        {status === 'sent' ? (
          <div className="feedback-sent" role="status">
            <p><strong>המשוב נשלח. תודה.</strong></p>
            <button type="button" className="btn btn-secondary" onClick={() => setStatus('idle')}>לשלוח עוד משוב</button>
          </div>
        ) : (
          <form onSubmit={send}>
            <label>מה עבד?
              <textarea rows={3} maxLength={2000} value={form.worked} onChange={(e) => set('worked', e.target.value)} />
            </label>
            <label>איפה נתקעתם, או מה לא היה ברור?
              <textarea rows={3} maxLength={2000} value={form.stuck} onChange={(e) => set('stuck', e.target.value)} />
            </label>
            <label>על איזה מסך?
              <select value={form.screen} onChange={(e) => set('screen', e.target.value)}>
                <option value="">על האפליקציה בכלל</option>
                {screens.map((screen) => <option key={screen}>{screen}</option>)}
              </select>
            </label>
            <fieldset>
              <legend>מי אתם? (לא חובה)</legend>
              {WHO.map((who) => (
                <button type="button" key={who} aria-pressed={form.who === who} onClick={() => set('who', form.who === who ? '' : who)}>{who}</button>
              ))}
            </fieldset>
            <label>מייל או טלפון, אם תרצו שנחזור אליכם (לא חובה)
              <input type="text" maxLength={200} value={form.contact} onChange={(e) => set('contact', e.target.value)} />
            </label>
            <input className="feedback-trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => set('website', e.target.value)} />
            <p className="feedback-note">התשובות נשמרות בטופס Google של מפתח האפליקציה. אל תכתבו פרטים מזהים על מטופלים או על אנשים אחרים.</p>
            {missing && <p role="alert" className="feedback-error">כתבו מה עבד או איפה נתקעתם, ואז שלחו.</p>}
            {status === 'failed' && <p role="alert" className="feedback-error">המשוב לא נשלח. מה שכתבתם עדיין כאן: נסו שוב, או מלאו את <a href={FORM_LINK} target="_blank" rel="noreferrer noopener">הטופס ב-Google</a>.</p>}
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>{status === 'sending' ? 'שולחים…' : 'שליחת משוב'}</button>
          </form>
        )}
      </section>
      <SharePanel />
    </div>
  );
}
