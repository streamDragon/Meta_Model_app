import { useEffect, useId, useRef, useState } from 'react';
import './world-panel.css';
import { WORLD_KEYS, type World } from './leverEngine';

function mix(from: string, to: string, t: number): string {
  const part = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  const blend = (i: number) => Math.round(part(from, i) + (part(to, i) - part(from, i)) * t);
  return `rgb(${blend(1)},${blend(3)},${blend(5)})`;
}
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Follows the target world smoothly, so the person sees what moved. */
function useSmoothWorld(target: World): World {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const still = typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { current.current = target; setShown(target); return; }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const pull = 1 - Math.exp(-(now - last) / 170);
      last = now;
      let moving = false;
      const next = { ...current.current };
      for (const key of WORLD_KEYS) {
        const gap = target[key] - next[key];
        if (Math.abs(gap) > 0.002) { next[key] += gap * pull; moving = true; } else next[key] = target[key];
      }
      current.current = next;
      setShown(next);
      if (moving) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

const CROWD = [
  { x: 296, y: 316, s: 1.05 }, { x: 512, y: 312, s: 1 }, { x: 214, y: 304, s: 0.92 }, { x: 590, y: 306, s: 0.95 },
  { x: 348, y: 298, s: 0.84 }, { x: 458, y: 296, s: 0.82 }, { x: 660, y: 298, s: 0.86 }, { x: 140, y: 298, s: 0.86 },
];
const TRAILS = [400, 262, 548, 128, 682];
const STARS = [[60, 40], [130, 92], [205, 30], [270, 74], [345, 38], [460, 60], [520, 26], [585, 88], [650, 44], [735, 76], [95, 140], [690, 132]];

export function WorldScene({ world: target, innerVoice, description, showGuide = false, wide = false }: {
  world: World; innerVoice: string; description: string; showGuide?: boolean;
  /** Wide frames crop the top edge, so the inner sentence sits lower. */
  wide?: boolean;
}) {
  const world = useSmoothWorld(target);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { light, width, crowd, loom, fog, paths, voice, weight, contact } = world;
  const wall = (1 - width) * 330;
  const wallFill = mix('#04141b', '#2f6468', light * 0.8);
  const slump = weight * 17;
  const guideX = 462 + (1 - contact) * 220;
  const loomScale = 0.35 + loom * 1.05;

  return (
    <svg className="world-scene" viewBox="0 0 800 440" role="img" aria-label={description} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={mix('#081b25', '#5bb8cc', light)} />
          <stop offset="1" stopColor={mix('#1a3b46', '#ffe3a1', light)} />
        </linearGradient>
        <radialGradient id={`${id}glow`}><stop offset="0" stopColor="#ffd45e" stopOpacity=".75" /><stop offset="1" stopColor="#ffd45e" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}fog`}><stop offset="0" stopColor="#c8d8da" stopOpacity=".95" /><stop offset=".55" stopColor="#c8d8da" stopOpacity=".6" /><stop offset="1" stopColor="#c8d8da" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="800" height="440" fill={`url(#${id}sky)`} />
      <g fill="#dcecee" opacity={clamp(1 - light * 2.2)}>{STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" />)}</g>
      <circle cx="400" cy={262 - light * 128} r={90 + light * 60} fill={`url(#${id}glow)`} opacity={light} />
      <circle cx="400" cy={262 - light * 128} r="32" fill={mix('#89a3a8', '#ffc52e', light)} opacity={0.25 + light * 0.75} />

      <path d="M0 236 90 176 170 214 262 150 372 226 470 168 566 220 660 158 748 208 800 182V260H0Z" fill={mix('#14333e', '#8fc0ae', light)} />
      <path d="M0 250C120 214 220 246 330 232S560 214 660 238 760 232 800 226V290H0Z" fill={mix('#102a33', '#5fa387', light)} />
      <path d="M0 256Q400 226 800 256V440H0Z" fill={mix('#0c212a', '#c6d890', light)} />

      {TRAILS.map((x, i) => (
        <path key={x} opacity={clamp(paths * 5 - i)} fill={mix('#47676c', '#fff4cc', light)}
          d={`M376 424Q${(376 + x) / 2 + (x - 400) * 0.12} 320 ${x - 3} 243H${x + 3}Q${(424 + x) / 2 + (x - 400) * 0.16} 320 424 424Z`} />
      ))}

      <g transform={`translate(400 330) scale(${loomScale})`} opacity={clamp(loom ** 1.4 * 1.2)} fill={mix('#020c11', '#3a6166', light)}>
        <path d="M-118 10C-116-88-78-122-34-130-52-144-58-164-54-186-48-222 48-222 54-186 58-164 52-144 34-130 78-122 116-88 118 10Z" />
      </g>

      <path fill={wallFill} d={`M-40-10H${wall}L${wall * 0.86} 70 ${wall * 1.02} 150 ${wall * 0.8} 236 ${wall * 0.94} 320 ${wall * 0.72} 450H-40Z`} />
      <path fill={wallFill} d={`M840-10H${800 - wall}L${800 - wall * 0.9} 84 ${800 - wall * 1.03} 166 ${800 - wall * 0.82} 250 ${800 - wall * 0.95} 336 ${800 - wall * 0.74} 450H840Z`} />

      {CROWD.map((p, i) => {
        const away = clamp(crowd * CROWD.length - i);
        const x = 400 + (p.x - 400) * (0.5 + 0.5 * width);
        return (
          <g key={p.x} transform={`translate(${x} ${p.y}) scale(${p.s})`}>
            <path d="M-17 34C-18 4-12-6 0-6S18 4 17 34Z" fill={mix('#e9b257', '#1c3a43', away)} />
            <circle cy="-17" r="11" fill={mix('#ffe0bd', '#122c35', away)} />
            <g opacity={1 - away} fill="none" stroke="#12303a" strokeWidth="1.700" strokeLinecap="round">
              <path d="M-4-18.500v.1M4-18.500v.1" strokeWidth="2.600" /><path d="M-4-13q4 3.500 8 0" />
            </g>
          </g>
        );
      })}

      <g opacity={fog * 0.85}>
        {[[210, 292, 270, 62], [590, 300, 280, 66], [400, 268, 330, 58], [400, 330, 220, 44]].map(([cx, cy, rx, ry]) => (
          <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}fog)`} />
        ))}
      </g>

      {showGuide && (
        <g transform={`translate(${guideX} 364)`} opacity={0.45 + contact * 0.55}>
          <path d="M-24 90C-25 8-16-6 0-6S25 8 24 90Z" fill="#f2a900" /><circle cy="-22" r="15" fill="#ffe0bd" />
          <path d="M-15-24C-14-42 14-42 15-24 8-31-4-32-15-24Z" fill="#12303a" />
        </g>
      )}

      {/* The person, seen from behind, facing their own world. */}
      <g transform="translate(400 356)">
        <path d={`M-32 90C-34 ${20 + slump}-26 ${slump - 2}-13 ${slump - 6}H13C26 ${slump - 2} 34 ${20 + slump} 32 90Z`} fill="#dd4a2f" />
        <circle cx={weight * 6} cy={slump - 24} r="18" fill="#12303a" />
        <g transform={`translate(0 ${slump + 14}) scale(${weight * 0.86})`} opacity={clamp(weight * 5)}>
          <path d="M-40 20-34-14-12-32 18-30 38-10 42 18 20 32-18 32Z" fill={mix('#5b7075', '#8ea3a4', light)} />
          <path d="M-34-14-12-32 18-30 4-12-20-4Z" fill="#ffffff" opacity=".18" />
        </g>
        <g fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity={clamp(voice * 1.3 - 0.2)}>
          {[0, 1, 2].map((ring) => {
            const r = 30 + ring * (6 + voice * 9);
            return <path key={ring} opacity={1 - ring * 0.25} d={`M${-r * 0.72} ${slump - 24 - r * 0.72}A${r} ${r} 0 0 1 ${r * 0.72} ${slump - 24 - r * 0.72}`} />;
          })}
        </g>
      </g>

      <text className="world-voice" x="400" y={(wide ? 104 : 58) + voice * 22} textAnchor="middle" fontSize={15 + voice * 37} opacity={0.35 + voice * 0.65}
        fill="#fff" stroke="#061820" strokeWidth={3 + voice * 3} strokeOpacity=".55" paintOrder="stroke" direction="rtl">
        {innerVoice}
      </text>
    </svg>
  );
}
