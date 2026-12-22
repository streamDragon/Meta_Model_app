import { Component, type ReactNode } from 'react';

/** Catches a screen that failed to download, for example after a new version was deployed. */
export class ScreenBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error('Screen failed to open:', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="card screen-failed" role="alert">
        <h2>המסך לא נפתח</h2>
        <p>ייתכן שהחיבור נקטע או שעלתה גרסה חדשה. ההתקדמות שלכם שמורה בדפדפן.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>לטעון מחדש</button>
      </div>
    );
  }
}
