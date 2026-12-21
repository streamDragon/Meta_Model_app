import { describe, expect, it } from 'vitest';
import { resolveRoute } from './navigation';
const routes = [{ id: 'home', route: '#home' }, { id: 'categories', route: '#categories' }, { id: 'practice', route: '#practice' }];
describe('shared routes', () => {
  it('opens the category link supplied by the user', () => expect(resolveRoute('', '?tab=categories&v=1.0.52', routes)).toBe('categories'));
  it('gives an explicit valid fragment precedence', () => expect(resolveRoute('#practice', '?tab=categories', routes)).toBe('practice'));
  it('recovers from malformed and unknown routes', () => {
    expect(resolveRoute('#%E0%A4%A', '?tab=categories', routes)).toBe('categories');
    expect(resolveRoute('#unknown', '?tab=unknown', routes)).toBe('home');
  });
  it('sends a retired duplicate route to the screen it duplicated', () => {
    const withClinic = [...routes, { id: 'gforce-clinic', route: '#gforce-clinic' }];
    expect(resolveRoute('#gforce-action-map', '', withClinic)).toBe('gforce-clinic');
    expect(resolveRoute('', '?tab=gforce-action-map', withClinic)).toBe('gforce-clinic');
  });
  it('resolves /feature/<id> paths and applies aliases', () => {
    const withClinic = [...routes, { id: 'gforce-clinic', route: '#gforce-clinic' }];
    expect(resolveRoute('', '', withClinic, '/feature/practice')).toBe('practice');
    expect(resolveRoute('', '', withClinic, '/feature/gforce-action-map')).toBe('gforce-clinic');
    expect(resolveRoute('#categories', '', withClinic, '/feature/practice')).toBe('categories');
    expect(resolveRoute('', '', withClinic, '/feature/%E0%A4%A')).toBe('home');
    expect(resolveRoute('', '', withClinic, '/feature/unknown')).toBe('home');
  });
});
