import { useState } from 'react';

export const APP_URL = 'https://meta-model-app.vercel.app/';
export const SHARE_TEXT = 'שינוי של מילה אחת משנה את כל התמונה. תרגול בעברית למטה-מודל ולשיחה:';

export function SharePanel() {
  const [note, setNote] = useState('');
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const copy = async () => {
    try { await navigator.clipboard.writeText(APP_URL); setNote('הקישור הועתק.'); }
    catch { setNote(`לא הצלחנו להעתיק. זה הקישור: ${APP_URL}`); }
  };
  const share = async () => {
    try { await navigator.share({ title: 'Meta Model Gym', text: SHARE_TEXT, url: APP_URL }); } catch { /* the person closed the share sheet */ }
  };
  return (
    <aside className="share-panel" aria-labelledby="share-title">
      <h2 id="share-title">לשלוח למישהו</h2>
      <figure>
        <img src="/assets/images/share.jpg" width={1200} height={630} alt="אותו אדם פעמיים: פעם בעולם חשוך וצר, ופעם בעולם מואר ופתוח" loading="lazy" />
        <figcaption>כך הקישור נראה בוואטסאפ.</figcaption>
      </figure>
      <div className="share-actions">
        <a className="btn share-whatsapp" href={`https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${APP_URL}`)}`} target="_blank" rel="noreferrer noopener">וואטסאפ</a>
        {canShare && <button type="button" className="btn btn-secondary" onClick={share}>שיתוף</button>}
        <button type="button" className="btn btn-secondary" onClick={copy}>העתקת קישור</button>
      </div>
      <p role="status">{note}</p>
    </aside>
  );
}
