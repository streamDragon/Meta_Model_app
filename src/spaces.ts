import type { IconName } from './components/Icon';

export type SpaceGroup = 'start' | 'practice' | 'deepen' | 'more';

export const SPACE_GROUPS: readonly { id: SpaceGroup; label: string }[] = [
  { id: 'start', label: 'להתחיל' },
  { id: 'practice', label: 'לתרגל' },
  { id: 'deepen', label: 'להעמיק' },
  { id: 'more', label: 'עוד' },
];

export interface SpaceTab { id: string; label: string }

/** One navigation entry. Screens that train the same thing share a space and appear as its tabs. */
export interface Space {
  id: string;
  label: string;
  hint: string;
  icon: IconName;
  group: SpaceGroup;
  inBottomNav?: boolean;
  tabs: readonly SpaceTab[];
}

export const SPACES: readonly Space[] = [
  { id: 'home', label: 'בית', hint: 'המסלול שלכם וההמשך שלו', icon: 'home', group: 'start', inBottomNav: true,
    tabs: [{ id: 'home', label: 'בית' }] },
  { id: 'levers', label: 'מנופים', hint: 'שינוי קטן, תמונת עולם אחרת', icon: 'levers', group: 'start', inBottomNav: true,
    tabs: [{ id: 'levers-lab', label: 'מעבדת המנופים' }] },
  { id: 'meta-model', label: 'מטה-מודל', hint: 'לזהות מה חסר במשפט ולשאול עליו', icon: 'lens', group: 'practice', inBottomNav: true,
    tabs: [
      { id: 'daily-set', label: 'הסט היומי' },
      { id: 'guided-meta-gym', label: 'תרגול מודרך' },
      { id: 'practice', label: 'תרגול חופשי' },
      { id: 'categories', label: 'מילון התבניות' },
    ] },
  { id: 'talk', label: 'שיחה', hint: 'להגיב נכון בתוך סיטואציה', icon: 'talk', group: 'practice', inBottomNav: true,
    tabs: [{ id: 'conversation', label: 'סיטואציות' }, { id: 'my-talk', label: 'השיחה שלכם' }, { id: 'ideas', label: 'רעיונות ליומיום' }, { id: 'bridge', label: 'מלכוד כפול' }] },
  { id: 'sleight', label: 'זריזות לשון', hint: 'לאתגר אמונה ולתקן כשהשיחה נשברת', icon: 'spiral', group: 'practice',
    tabs: [{ id: 'sleight-workshop', label: 'סימולטור שיחה' }, { id: 'rupture-workshop', label: 'סדנת פיצוצים' }] },
  { id: 'clinic', label: 'קליניקה', hint: 'לתשאל ולמפות מטופל בדיוני', icon: 'compass', group: 'deepen',
    tabs: [
      { id: 'framing', label: 'פריימינג' },
      { id: 'gforce-clinic', label: 'קליניקת G-Force' },
      { id: 'gforce-manual-map', label: 'מפה ידנית' },
    ] },
  { id: 'breen', label: 'מייקל ברין', hint: 'טבלה, שלשות והרחבת זהות', icon: 'layers', group: 'deepen',
    tabs: [{ id: 'breen-lab', label: 'טבלה ושלשות' }, { id: 'practice-triples-radar', label: 'רדאר שלשות' }] },
  { id: 'depth', label: 'מפות עומק', hint: 'רמות, ערכים והנחות מתחת למשפט', icon: 'layers', group: 'deepen',
    tabs: [
      { id: 'prismlab', label: 'פריזמות' },
      { id: 'valueslab', label: 'ערכים ואילוצים' },
      { id: 'hidden-belief-xray', label: 'אמונות נסתרות' },
      { id: 'identity-lab', label: 'זהות' },
      { id: 'sentence-map', label: 'מפת המשפט' },
      { id: 'practice-wizard', label: 'גשר רגש–שפה' },
    ] },
  { id: 'change', label: 'ממחשבה לצעד', hint: 'לבדוק מחשבה ולבנות פעולה', icon: 'step', group: 'deepen',
    tabs: [
      { id: 'beliefs-reality-lab', label: 'אמונות ומציאות' },
      { id: 'blueprint', label: 'בונה צעדים' },
      { id: 'michael-hall-daily-gym', label: 'כרטיס משמעות יומי' },
    ] },
  { id: 'body', label: 'גוף וקשב', hint: 'תנועות מעבר והתבוננות', icon: 'body', group: 'deepen',
    tabs: [{ id: 'coach-crash-gym', label: 'COACH / CRASH' }, { id: 'body-cue-lab', label: 'התבוננות בגוף' }] },
  { id: 'tools', label: 'כלים שמורים', hint: '12 תרגילים ממוקדים', icon: 'box', group: 'more',
    tabs: [{ id: 'legacy-tools', label: 'כלים שמורים' }] },
  { id: 'about', label: 'על הפרויקט', hint: 'שיטה, מקורות, משוב ושיתוף', icon: 'info', group: 'more',
    tabs: [{ id: 'about', label: 'על הפרויקט' }, { id: 'feedback', label: 'משוב ושיתוף' }] },
];

export function spaceOf(featureId: string): Space {
  return SPACES.find((space) => space.tabs.some((tab) => tab.id === featureId)) ?? SPACES[0];
}

export function tabLabel(featureId: string): string {
  return spaceOf(featureId).tabs.find((tab) => tab.id === featureId)?.label ?? featureId;
}
