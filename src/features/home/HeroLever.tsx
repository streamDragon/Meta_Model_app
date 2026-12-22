import { useMemo, useState } from 'react';
import { LEVER_CASES, sentenceOf } from '../levers/leverCases';
import { senses, worldFromWords, type Notch } from '../levers/leverEngine';
import { WorldScene } from '../levers/WorldScene';
import '../levers/levers.css';

const item = LEVER_CASES[0];

/** The product in one gesture: one lever, one sentence, a different world. */
export function HeroLever() {
  const [clear, setClear] = useState(0);
  const notches = item.words.map((_, i) => (i < clear ? 2 : 0) as Notch);
  const world = useMemo(() => worldFromWords(item.words.map((word, i) => ({ kind: word.kind, notch: i < clear ? 2 : 0 }))), [clear]);
  const sentence = sentenceOf(item, notches);
  const sensed = senses(world);
  return (
    <section className="hero-lever" aria-labelledby="hero-title">
      <WorldScene world={world} innerVoice={item.innerVoice} description={`העולם של ${item.person}. ${sensed.see}`} />
      <div className="hero-copy">
        <h1 id="hero-title">שינוי של מילה אחת משנה את כל התמונה</h1>
        <p className="hero-sentence" aria-live="polite">״{sentence}״</p>
        <div className="lever hero-control">
          <label>
            <span className="lever-label">{clear < 3 ? item.words[clear].question : 'עכשיו יש אדם, מעשה וזמן.'}</span>
            <input type="range" min={0} max={3} step={1} value={clear} aria-label="לדייק את המשפט" aria-valuetext={sentence}
              style={{ '--fill': `${(clear / 3) * 100}%` } as React.CSSProperties} onChange={(e) => setClear(Number(e.target.value))} />
          </label>
          <div className="lever-ends" aria-hidden="true"><span>כמו שנאמר</span><span>מדויק</span></div>
        </div>
        <button type="button" className="btn btn-hero" onClick={() => { window.location.hash = 'levers-lab'; }}>לכל המנופים</button>
      </div>
    </section>
  );
}
