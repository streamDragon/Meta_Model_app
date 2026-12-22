// Remembers which screen the person came from, so feedback can name it.
// js/app-frame.js writes the same key from the standalone tools.
const KEY = 'lastScreen';

export function rememberScreen(label: string): void {
  try { sessionStorage.setItem(KEY, label); } catch { /* storage unavailable */ }
}
export function lastScreen(): string {
  try { return sessionStorage.getItem(KEY) ?? ''; } catch { return ''; }
}
