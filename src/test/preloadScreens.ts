// Import from tests that render the whole App: screens load on demand, and this
// makes them all available before the first render.
import { FEATURES } from '../registry';

await Promise.all(FEATURES.map((feature) => feature.component.preload()));
