import { useEffect, useRef, useState, type ReactNode } from 'react';
import { describeShift } from './dialogueWorld';
import { senses, type World } from './leverEngine';
import { WorldScene } from './WorldScene';

const describe = (world: World) => { const s = senses(world); return `${s.see} ${s.hear} ${s.feel}`; };

/** The person's world inside a dialogue exercise, with a line naming what the last move changed. */
export function WorldPanel({ world, innerVoice, idle, children }: {
  world: World; innerVoice: string; idle: string; children?: ReactNode;
}) {
  const previous = useRef(world);
  const [shift, setShift] = useState('');
  useEffect(() => {
    const change = describeShift(previous.current, world);
    previous.current = world;
    if (change) setShift(change);
  }, [world]);
  return (
    <figure className="world-panel">
      <div className="world-panel-view">
        <WorldScene world={world} innerVoice={innerVoice} showGuide wide description={`העולם שלו עכשיו. ${describe(world)}`} />
      </div>
      <figcaption aria-live="polite">{shift ? <><strong>מה זז:</strong> {shift}.</> : idle}</figcaption>
      {children}
    </figure>
  );
}

/** Closing picture: where the person's world started and where it is now. */
export function WorldBeforeAfter({ before, after, voiceBefore, voiceAfter }: {
  before: World; after: World; voiceBefore: string; voiceAfter?: string;
}) {
  return (
    <div className="world-pair">
      <figure><WorldScene world={before} innerVoice={voiceBefore} showGuide description={`בתחילת השיחה. ${describe(before)}`} /><figcaption>בתחילת השיחה</figcaption></figure>
      <figure><WorldScene world={after} innerVoice={voiceAfter ?? voiceBefore} showGuide description={`בסוף השיחה. ${describe(after)}`} /><figcaption>בסוף השיחה</figcaption></figure>
    </div>
  );
}
