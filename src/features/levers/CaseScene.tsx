import type { LeverCase } from './leverCases';
import type { World } from './leverEngine';
import { caseSceneCopy, FRAMES, type SceneStage } from './caseScenes';
import './case-scene.css';

/** Three different scenes of the same case, rather than a generic landscape.
 * Lighting and picture intensity still follow every lever, even between scenes. */
export function CaseScene({ item, stage, world, hero = false }: {
  item: LeverCase; stage: SceneStage; world: World; hero?: boolean;
}) {
  const copy = caseSceneCopy(item, stage);
  const active = stage === 'detached' ? 'event' : stage;
  // Keep faces and concrete details legible, even when the inner light is low.
  const brightness = 0.83 + 0.17 * world.light;
  const saturation = stage === 'detached' ? 0.35 : 0.75 + 0.25 * (1 - world.fog);
  const scale = stage === 'detached' ? 1 : 1 + 0.025 * world.loom;
  return (
    <figure className={`case-scene${hero ? ' case-scene--hero' : ''}`} data-stage={stage}>
      <div className="case-scene-picture" role="img" aria-label={`${item.person}: ${copy.label} ${copy.detail}`}>
        <div className="case-scene-frames" style={{ filter: `brightness(${brightness}) saturate(${saturation})`, transform: `scale(${scale})` }}>
          {FRAMES.map(frame => (
            <img key={`${item.id}-${frame}`} src={`/assets/images/levers-v2/${item.id}-${frame}.webp`}
              alt="" aria-hidden="true" draggable={false} className={frame === active ? 'case-frame is-active' : 'case-frame'} />
          ))}
        </div>
      </div>
      <figcaption className="case-scene-caption" aria-live="polite" aria-atomic="true">
        <strong>{copy.label}</strong>
        <span>{copy.detail}</span>
      </figcaption>
    </figure>
  );
}
