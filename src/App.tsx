import { Suspense, useCallback, useEffect, useState } from 'react';
import { FEATURES, getFeature } from './registry';
import { SPACE_GROUPS, SPACES, spaceOf, tabLabel, type Space } from './spaces';
import { Icon } from './components/Icon';
import { PathNext, PathStrip, SpaceTabs } from './components/PathStrip';
import { ScreenBoundary } from './components/ScreenBoundary';
import { LearningPathProvider } from './store/learningPath';
import { rememberScreen } from './lib/lastScreen';
import { resolveRoute } from './lib/navigation';
import { ConversationLearningProvider } from './store/conversationLearning';
import { MobileFallback } from './components/MobileFallback';
import { WhyItMatters } from './components/WhyItMatters';
import { FeatureIntro } from './components/FeatureIntro';
import { useIsMobile } from './lib/useIsMobile';
import { HintProvider, useHint } from './store/hint';
import { ProgressProvider, useProgress } from './store/useProgress';
import { PracticeLaunchProvider } from './store/practiceLaunch';
import type { BadgeAward } from './store/progress';

const SOUND_KEY = 'soundEnabled';
const OWN_TITLE = new Set(['home', 'bridge', 'sleight-workshop', 'feedback']);

function getTabFromHash(): string {
  return resolveRoute(window.location.hash, window.location.search, FEATURES, window.location.pathname);
}

function useHashRoute() {
  const [activeTab, setActiveTab] = useState<string>(getTabFromHash);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash());
      // A new screen opens at its top; a smooth scroll can be cut short by the screen loading.
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((tab: string) => {
    window.location.hash = tab;
  }, []);

  return { activeTab, navigate };
}

// Short welcome chime (Web Audio). Played only when the user enables sound —
// audio is opt-in (audit Phase 2: no surprise autoplay).
function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, duration: 0.4, delay: 0 },
      { freq: 659.25, duration: 0.4, delay: 0.15 },
      { freq: 783.99, duration: 0.5, delay: 0.3 },
    ];
    notes.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = note.freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.08, now + note.delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + note.delay + note.duration);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.duration);
    });
  } catch {
    // audio not supported — ignore
  }
}

function useSoundSetting() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(SOUND_KEY) === '1';
    } catch {
      return false;
    }
  });

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_KEY, next ? '1' : '0');
      } catch {
        // storage unavailable
      }
      if (next) playChime();
      return next;
    });
  }, []);

  return { enabled, toggle };
}

function RailProgress() {
  const { progress } = useProgress();
  return (
    <div className="rail-progress" aria-label="התקדמות מהירה">
      <div className="rail-progress-item">
        <strong>{progress.xp}</strong>
        <span>XP</span>
      </div>
      <div className="rail-progress-item">
        <strong>{progress.streak}</strong>
        <span>רצף ימים</span>
      </div>
      <div className="rail-progress-item">
        <strong>{progress.badges.length}</strong>
        <span>תגים</span>
      </div>
    </div>
  );
}

function AppShell() {
  const { activeTab, navigate } = useHashRoute();
  const [moreOpen, setMoreOpen] = useState(false);
  const activeSpace = spaceOf(activeTab);
  // Returning to a space reopens the tab the person used last.
  const [lastTab, setLastTab] = useState<Record<string, string>>({});
  useEffect(() => setLastTab((old) => ({ ...old, [spaceOf(activeTab).id]: activeTab })), [activeTab]);
  // Feedback names the screen the person came from.
  useEffect(() => {
    const space = spaceOf(activeTab);
    if (space.id !== 'about') rememberScreen(space.tabs.length > 1 ? `${space.label}: ${tabLabel(activeTab)}` : space.label);
  }, [activeTab]);
  const openSpace = (space: Space) => { setMoreOpen(false); navigate(lastTab[space.id] ?? space.tabs[0].id); };
  const warmUp = (space: Space) => { getFeature(space.tabs[0].id)?.component.preload().catch(() => undefined); };

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMoreOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);
  const { hint, closeHint } = useHint();
  const sound = useSoundSetting();
  const isMobile = useIsMobile();
  // Lazy mount + keep alive: a feature renders on first visit and stays
  // mounted afterwards so in-progress sessions survive tab switches.
  const [visited, setVisited] = useState<Set<string>>(() => new Set([activeTab]));
  useEffect(() => {
    setVisited((v) => (v.has(activeTab) ? v : new Set(v).add(activeTab)));
  }, [activeTab]);

  return (
    <div className="app-layout">
      <aside className="side-rail">
        <div className="rail-brand">
          <span className="rail-logo"><Icon name="levers" size={28} /></span>
          <div>
            <div className="rail-title">Meta Model Gym</div>
            <div className="rail-tagline">מילים, תמונות עולם ושיחה</div>
          </div>
        </div>

        <nav className="rail-nav" aria-label="מסכי האפליקציה">
          {SPACE_GROUPS.map((group) => (
            <div key={group.id} className="rail-group">
              <span className="rail-group-label">{group.label}</span>
              {SPACES.filter((space) => space.group === group.id).map((space) => (
                <button
                  key={space.id}
                  type="button"
                  className={`rail-link ${activeSpace.id === space.id ? 'active' : ''}`}
                  aria-current={activeSpace.id === space.id ? 'page' : undefined}
                  onClick={() => openSpace(space)}
                  onPointerEnter={() => warmUp(space)}
                  onFocus={() => warmUp(space)}
                >
                  <Icon name={space.icon} />
                  <span className="rail-label">{space.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <RailProgress />

        <div className="rail-foot">
          <button type="button" className="sound-toggle" onClick={() => navigate('feedback')}>
            <Icon name="talk" size={18} />
            <span>משוב ושיתוף</span>
          </button>
          <button type="button" className="sound-toggle" onClick={sound.toggle} aria-pressed={sound.enabled} aria-label="צלילים" title={sound.enabled ? 'צלילים פעילים' : 'צלילים כבויים'}>
            <Icon name={sound.enabled ? 'sound' : 'mute'} size={18} />
          </button>
        </div>
      </aside>

      <div className="workspace-wrap">
        <header className="mobile-topbar">
          <span className="topbar-logo"><Icon name="levers" size={24} /></span>
          <div>
            <strong>Meta Model Gym</strong>
            <small>{activeSpace.label}</small>
          </div>
        </header>

        {hint && (
          <div className="app-toast" role="status">
            <span>{hint}</span>
            <button type="button" onClick={closeHint} className="close-hint" aria-label="סגירת ההודעה">
              ✕
            </button>
          </div>
        )}

        <main className="workspace">
          {/* Most screens open with an h2; assistive technology still needs one page title. */}
          {!OWN_TITLE.has(activeTab) && <h1 className="sr-only">{getFeature(activeTab)?.title}</h1>}
          <SpaceTabs label={activeSpace.label} tabs={activeSpace.tabs} activeId={activeTab} />
          <PathStrip featureId={activeTab} />
          <FeatureIntro key={activeTab} featureId={activeTab} />
          {/* All features stay mounted (like the legacy tab system) so
              in-progress trainer/blueprint/prism state survives tab switches. */}
          {FEATURES.map((f) => {
            const Feature = f.component;
            if (!visited.has(f.id) && activeTab !== f.id) return null;
            // Desktop-only features get a graceful fallback on small screens
            // instead of a broken squeezed layout (product rule, audit §5).
            const showFallback = isMobile && f.mobileSupport === 'none';
            return (
              <section
                key={f.id}
                id={f.id}
                className={`tab-content ${activeTab === f.id ? 'active' : ''}`}
                hidden={activeTab !== f.id}
              >
                {showFallback ? <MobileFallback feature={f} /> : (
                  <ScreenBoundary>
                    <Suspense fallback={<p className="screen-loading" role="status">פותחים את {f.title}…</p>}><Feature /></Suspense>
                  </ScreenBoundary>
                )}
              </section>
            );
          })}
          <PathNext featureId={activeTab} />
        </main>

        <WhyItMatters featureId={activeTab} />

        <nav className="bottom-nav" aria-label="ניווט מהיר במובייל">
          {SPACES.filter((space) => space.inBottomNav).map((space) => (
            <button
              key={space.id}
              type="button"
              className={`bottom-nav-btn ${activeSpace.id === space.id && !moreOpen ? 'active' : ''}`}
              aria-current={activeSpace.id === space.id ? 'page' : undefined}
              onClick={() => openSpace(space)}
            >
              <Icon name={space.icon} />
              <strong>{space.label}</strong>
            </button>
          ))}
          <button
            type="button"
            className={`bottom-nav-btn ${moreOpen || !activeSpace.inBottomNav ? 'active' : ''}`}
            aria-expanded={moreOpen}
            aria-controls="more-sheet"
            onClick={() => setMoreOpen((open) => !open)}
          >
            <Icon name="menu" />
            <strong>עוד</strong>
          </button>
        </nav>

        {moreOpen && (
          <div className="more-sheet-backdrop" onClick={() => setMoreOpen(false)}>
            <div
              id="more-sheet"
              className="more-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="כל הכלים"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="more-sheet-head">
                <strong>כל הכלים</strong>
                <button type="button" className="more-sheet-close" onClick={() => setMoreOpen(false)} aria-label="סגירה">
                  ✕
                </button>
              </div>
              {SPACE_GROUPS.map((group) => {
                const items = SPACES.filter((space) => space.group === group.id && !space.inBottomNav);
                if (items.length === 0) return null;
                return (
                  <section key={group.id} className="more-sheet-group">
                    <h2>{group.label}</h2>
                    {items.map((space) => (
                      <button
                        key={space.id}
                        type="button"
                        className={`more-sheet-item ${activeSpace.id === space.id ? 'active' : ''}`}
                        onClick={() => openSpace(space)}
                      >
                        <span className="more-sheet-icon"><Icon name={space.icon} /></span>
                        <span className="more-sheet-text">
                          <strong>{space.label}</strong>
                          <small>{space.hint}</small>
                        </span>
                      </button>
                    ))}
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AppWithProviders() {
  const { showHint } = useHint();
  const onBadges = useCallback(
    (badges: BadgeAward[]) => {
      badges.forEach((b) => showHint(`🏆 פתחת תג חדש: ${b.name}`));
    },
    [showHint],
  );

  return (
    <ProgressProvider onBadges={onBadges}>
      <ConversationLearningProvider>
        <PracticeLaunchProvider>
          <LearningPathProvider>
            <AppShell />
          </LearningPathProvider>
        </PracticeLaunchProvider>
      </ConversationLearningProvider>
    </ProgressProvider>
  );
}

export default function App() {
  return (
    <HintProvider>
      <AppWithProviders />
    </HintProvider>
  );
}
