import { createElement, type ComponentType, type ReactElement } from 'react';

/** A screen whose code is fetched on first visit. */
export interface Screen {
  (): ReactElement;
  preload: () => Promise<void>;
}

// Unlike React.lazy, a preloaded screen renders synchronously. That avoids a
// loading flash after a hover preload, and lets tests preload everything once.
export function lazyScreen(load: () => Promise<ComponentType>): Screen {
  let loaded: ComponentType | null = null;
  let pending: Promise<void> | null = null;
  const preload = () => {
    pending ??= load().then(
      (component) => { loaded = component; },
      (error: unknown) => { pending = null; throw error; },
    );
    return pending;
  };
  const LazyScreen = () => {
    if (!loaded) throw preload();
    return createElement(loaded);
  };
  return Object.assign(LazyScreen, { preload });
}
