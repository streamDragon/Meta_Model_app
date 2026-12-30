import { lazyScreen, type Screen } from './lib/lazyScreen';

const ConversationGymPage = lazyScreen(() => import('./features/trainer/ConversationGymPage').then((m) => m.ConversationGymPage));
const SleightOfMouthPage = lazyScreen(() => import('./features/sleight/SleightOfMouthPage').then((m) => m.SleightOfMouthPage));
const RuptureWorkshopPage = lazyScreen(() => import('./features/sleight/RuptureWorkshopPage').then((m) => m.RuptureWorkshopPage));
const CoachCrashGym = lazyScreen(() => import('./features/coachcrash/CoachCrashGym').then((m) => m.CoachCrashGym));
const BodyCueLab = lazyScreen(() => import('./features/coachcrash/BodyCueLab').then((m) => m.BodyCueLab));
const HiddenBeliefXrayPage = lazyScreen(() => import('./features/hiddenbelief/HiddenBeliefXrayPage').then((m) => m.HiddenBeliefXrayPage));
const BridgePage = lazyScreen(() => import('./features/bridge/BridgePage').then((m) => m.BridgePage));
const FramingToolPage = lazyScreen(() => import('./features/framing/FramingToolPage').then((m) => m.FramingToolPage));
const DailySetPage = lazyScreen(() => import('./features/daily/DailySetPage').then((m) => m.DailySetPage));
const HomePage = lazyScreen(() => import('./features/home/HomePage').then((m) => m.HomePage));
const CategoriesPage = lazyScreen(() => import('./features/categories/CategoriesPage').then((m) => m.CategoriesPage));
const TrainerPage = lazyScreen(() => import('./features/trainer/TrainerPage').then((m) => m.TrainerPage));
const GuidedMetaGym = lazyScreen(() => import('./features/trainer/GuidedMetaGym').then((m) => m.GuidedMetaGym));
const BlueprintPage = lazyScreen(() => import('./features/blueprint/BlueprintPage').then((m) => m.BlueprintPage));
const GForceActionMapPage = lazyScreen(() => import('./features/gforce/GForceActionMapPage').then((m) => m.GForceActionMapPage));
const GForceClinicPage = lazyScreen(() => import('./features/gforce/GForceClinicPage').then((m) => m.GForceClinicPage));
const PrismLabPage = lazyScreen(() => import('./features/prismlab/PrismLabPage').then((m) => m.PrismLabPage));
const ValuesLabPage = lazyScreen(() => import('./features/valueslab/ValuesLabPage').then((m) => m.ValuesLabPage));
const BeliefsRealityLab = lazyScreen(() => import('./features/cbt/BeliefsRealityLab').then((m) => m.BeliefsRealityLab));
const AboutPage = lazyScreen(() => import('./features/about/AboutPage').then((m) => m.AboutPage));
const FeedbackPage = lazyScreen(() => import('./features/feedback/FeedbackPage').then((m) => m.FeedbackPage));
const MichaelHallDailyGym = lazyScreen(() => import('./components/MichaelHallDailyGym').then((m) => m.MichaelHallDailyGym));
const LegacyToolsPage = lazyScreen(() => import('./features/legacy/LegacyToolsPage').then((m) => m.LegacyToolsPage));
const IdeasPage = lazyScreen(() => import('./features/ideas/IdeasPage').then((m) => m.IdeasPage));
const MyTalkPage = lazyScreen(() => import('./features/mytalk/MyTalkPage').then((m) => m.MyTalkPage));
const LeversLab = lazyScreen(() => import('./features/levers/LeversLab').then((m) => m.LeversLab));

const BreenLab = lazyScreen(() => import('./features/advanced/AdvancedLabs').then((m) => m.BreenLab));
const TriplesRadar = lazyScreen(() => import('./features/advanced/AdvancedLabs').then((m) => m.TriplesRadar));
const IdentityLab = lazyScreen(() => import('./features/advanced/AdvancedLabs').then((m) => m.IdentityLab));
const SentenceMap = lazyScreen(() => import('./features/advanced/AdvancedLabs').then((m) => m.SentenceMap));
const FeelingBridge = lazyScreen(() => import('./features/advanced/AdvancedLabs').then((m) => m.FeelingBridge));

export type Support = 'full' | 'partial' | 'none';
export type FeatureStatus = 'production' | 'beta' | 'prototype' | 'broken';
export type TheoryFamily =
  | 'meta-model'
  | 'logical-levels'
  | 'systemic-matrix'
  | 'prisms'
  | 'reframing'
  | 'anchors-habits'
  | 'sensory'
  | 'values-criteria'
  | 'cbt-beliefs'
  | 'dashboard'
  | 'gforce'
  | 'coach-crash';

export interface FeatureDef {
  id: string;
  title: string;
  shortDescription: string;
  theoryFamily: TheoryFamily;
  skillTrained: string;
  difficulty: 1 | 2 | 3;
  desktopSupport: Support;
  mobileSupport: Support;
  dataSource: string;
  route: string; // hash route, e.g. '#practice'
  component: Screen;
  status: FeatureStatus;
  sourceValidation: 'verified' | 'placeholder';
  navLabel: string;
  icon: string;
  /** Copy for the graceful mobile fallback screen (used when mobileSupport === 'none'). */
  mobileFallback?: {
    why: string;
    stillCanDo: string;
  };
}

// Every screen in the app. How screens are grouped in the navigation lives in spaces.ts.
export const FEATURES: FeatureDef[] = [
  {
    id: 'home',
    title: 'בית',
    shortDescription: 'תוכנית תרגול, מעקב לפי מיומנות ויישום בשיחה',
    theoryFamily: 'dashboard',
    skillTrained: 'ניווט והרגלי תרגול',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'localStorage:userProgress',
    route: '#home',
    component: HomePage,
    status: 'production',
    sourceValidation: 'verified',
    navLabel: 'בית',
    icon: '🏠',
  },
  {
    id: 'levers-lab',
    title: 'מעבדת המנופים',
    shortDescription: 'מזיזים מילה, טון או תמונה פנימית ורואים איך משתנה העולם שהאדם רואה, שומע ומרגיש',
    theoryFamily: 'sensory',
    skillTrained: 'לראות קשר בין פעולה קטנה בשיחה לבין תמונת העולם שנבנית סביבה',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'src/features/levers/leverCases.ts + leverEngine.ts',
    route: '#levers-lab',
    component: LeversLab,
    status: 'beta',
    sourceValidation: 'placeholder',
    navLabel: 'מעבדת המנופים',
    icon: '🎚️',
  },
  {
    id: 'daily-set', title: 'האימון של היום',
    shortDescription: 'סט קצר של 8 פריטים: זיהוי, שאלה למטרה, ניסוח משלכם וחזרה על טעות',
    theoryFamily: 'meta-model', skillTrained: 'זיהוי, בחירת שאלה וניסוח שאלה משלכם',
    difficulty: 1, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'packs/meta-model-core.json#practice_statements', route: '#daily-set',
    component: DailySetPage, status: 'beta', sourceValidation: 'verified',
    navLabel: 'האימון של היום', icon: '🏋️',
  },
  {
    id: 'conversation', title: 'אימון שיחה',
    shortDescription: 'הקשבה, בירור, הסכמה, תזמון וצעד בתוך סיטואציה יומיומית',
    theoryFamily: 'meta-model', skillTrained: 'בחירת תגובה לפי המטרה וההקשר',
    difficulty: 2, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/data/conversationScenarios.ts', route: '#conversation',
    component: ConversationGymPage, status: 'beta', sourceValidation: 'placeholder',
    navLabel: 'אימון שיחה', icon: '💬',
  },
  {
    id: 'bridge', title: 'התמודדות עם Double Bind · יציאה ממלכוד כפול',
    shortDescription: 'מסרים סותרים, מחסום ליציאה מהשדה, אמת חלקית ומטא־תקשורת',
    theoryFamily: 'values-criteria', skillTrained: 'לזהות Double Bind ולפתוח את המסגרת לפני חיבור אפשרי',
    difficulty: 1, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/features/bridge/bridgeEngine.ts + src/store/bridgeStore.ts',
    route: '#bridge', component: BridgePage,
    status: 'beta', sourceValidation: 'placeholder',
    navLabel: 'מלכוד כפול', icon: '🧩',
  },
  {
    id: 'sleight-workshop', title: 'זריזות לשון וסדנת פיצוצים',
    shortDescription: 'סימולטור שיחה: מקרה, שאלות מטה־מודל, 14 תבניות דילטס, שבעה כיווני Mind-Lines ותיקון התנגדויות',
    theoryFamily: 'reframing', skillTrained: 'בירור אמונה, אתגור, כיול ותיקון קרע בקשר',
    difficulty: 3, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/data/sleightConversation.ts + src/features/sleight/simulation.ts',
    route: '#sleight-workshop', component: SleightOfMouthPage,
    status: 'production', sourceValidation: 'verified',
    navLabel: 'זריזות לשון', icon: '🌀',
  },
  {
    id: 'rupture-workshop', title: 'סדנת פיצוצים והתנגדויות',
    shortDescription: 'אימון בתיקון עימות, נסיגה, הצפה, תקיעות והצטרפות מוגזמת',
    theoryFamily: 'reframing', skillTrained: 'תיקון קשר, לקיחת אחריות, התאמת הקצב והשיחה',
    difficulty: 3, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/features/sleight/RuptureWorkshop.tsx',
    route: '#rupture-workshop', component: RuptureWorkshopPage,
    status: 'production', sourceValidation: 'verified',
    navLabel: 'סדנת פיצוצים', icon: '🧯',
  },
  {
    id: 'coach-crash-gym', title: 'COACH / CRASH · תנועות מעבר וקשב',
    shortDescription: 'חמש תנועות מעבר כפי שהודגמו בשיעור, ברצף רגיל ובריכוז עדין; עם הרחבות תרגול באפליקציה',
    theoryFamily: 'coach-crash',
    skillTrained: 'הכרת תנועות המעבר, קשב, החזקה ותרגול רציף; יישום בחיים כהרחבה נפרדת',
    difficulty: 2, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/features/coachcrash/CoachCrashGym.tsx',
    route: '#coach-crash-gym', component: CoachCrashGym,
    status: 'beta', sourceValidation: 'placeholder',
    navLabel: 'COACH / CRASH', icon: '🧍',
  },
  {
    id: 'body-cue-lab', title: 'מעבדת התבוננות בגוף',
    shortDescription: '20 מצבי תרגול להתבוננות בסימני גוף, הפרדה בין תצפית לפרשנות ותשומת לב למשאבים',
    theoryFamily: 'coach-crash',
    skillTrained: 'זיהוי תצפיות גופניות והימנעות מהסקת מסקנות אוטומטיות על רגשות וכוונות',
    difficulty: 2, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/features/coachcrash/bodyCueCases.ts',
    route: '#body-cue-lab', component: BodyCueLab,
    status: 'beta', sourceValidation: 'placeholder',
    navLabel: 'התבוננות בגוף', icon: '🧍',
  },
  {
    id: 'hidden-belief-xray', title: 'רנטגן אמונות נסתרות',
    shortDescription: 'השערות על קשרי משמעות בין משפטים, עם ראיות ושאלות לבדיקה',
    theoryFamily: 'meta-model', skillTrained: 'זיהוי פערים בין משפטים והצעת שאלת בירור ללא אבחון',
    difficulty: 3, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/features/hiddenbelief/hiddenBeliefEngine.ts',
    route: '#hidden-belief-xray', component: HiddenBeliefXrayPage,
    status: 'beta', sourceValidation: 'placeholder',
    navLabel: 'אמונות נסתרות', icon: '🔬',
  },
  {
    id: 'framing', title: 'פריימינג טול',
    shortDescription: 'לחשוף את מפת האדם בלי לאתגר את דבריו',
    theoryFamily: 'meta-model', skillTrained: 'בניית תמונת ההקשר, כוונה, תוצאה וודאות',
    difficulty: 2, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/data/framingCrossGame.ts', route: '#framing',
    component: FramingToolPage, status: 'beta', sourceValidation: 'verified',
    navLabel: 'פריימינג טול', icon: '🗺️',
  },
  {
    id: 'categories',
    title: 'קטגוריות',
    shortDescription: 'שלוש משפחות ההפרה: מחיקה, עיוות והכללה — עם דוגמאות ושאלות',
    theoryFamily: 'meta-model',
    skillTrained: 'הבנת מבנה ההפרות הלשוניות',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'packs/meta-model-core.json#categories',
    route: '#categories',
    component: CategoriesPage,
    status: 'production',
    sourceValidation: 'verified',
    navLabel: 'קטגוריות',
    icon: '📚',
  },
  {
    id: 'practice',
    title: 'תרגול',
    shortDescription: 'זיהוי מהיר של סוג ההפרה עם משוב מיידי ו-XP',
    theoryFamily: 'meta-model',
    skillTrained: 'זיהוי מחיקה / עיוות / הכללה',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'packs/meta-model-core.json#practice_statements',
    route: '#practice',
    component: TrainerPage,
    status: 'production',
    sourceValidation: 'verified',
    navLabel: 'תרגול זיהוי',
    icon: '🎯',
  },
  {
    id: 'guided-meta-gym', title: 'מעבדת מטה מודל מונחית',
    shortDescription: 'משחק NLP מטרתי: בירור, שיקוף ואתגור עם מדריכה',
    theoryFamily: 'meta-model', skillTrained: 'בחירת שאלה לפי מטרת השיחה',
    difficulty: 2, desktopSupport: 'full', mobileSupport: 'full',
    dataSource: 'src/features/trainer/GuidedMetaGym.tsx', route: '#guided-meta-gym',
    component: GuidedMetaGym, status: 'beta', sourceValidation: 'verified',
    navLabel: 'מטה מודל מונחה', icon: '🎮',
  },
  {
    id: 'my-talk',
    title: 'השיחה שלכם',
    shortDescription: 'משפט אמיתי שאמרו לכם, ותגובה שאתם מנסחים',
    theoryFamily: 'meta-model',
    skillTrained: 'לנסח תגובה משלכם לשיחה אמיתית',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'src/lib/ownTalk.ts',
    route: '#my-talk',
    component: MyTalkPage,
    status: 'beta',
    sourceValidation: 'placeholder',
    navLabel: 'השיחה שלכם',
    icon: '✍️',
  },
  {
    id: 'ideas',
    title: 'רעיונות ליומיום',
    shortDescription: 'רגעים מוכרים, הרעיון שמאחוריהם וניסוי אחד להיום',
    theoryFamily: 'meta-model',
    skillTrained: 'להעביר רעיון על שפה והקשבה לשיחה אמיתית',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'src/data/everydayIdeas.ts',
    route: '#ideas',
    component: IdeasPage,
    status: 'beta',
    sourceValidation: 'verified',
    navLabel: 'רעיונות ליומיום',
    icon: '💬',
  },
  {
    id: 'michael-hall-daily-gym',
    title: 'חדר אימון יומי - מייקל הול',
    shortDescription:
      'כרטיס יומי קצר של Neuro-Semantics: תמצית, שאלה, תרגילים, יישום והערות אישיות',
    theoryFamily: 'systemic-matrix',
    skillTrained: 'אימון יומי בחשיבה, משמעות ופתרון בעיות',
    difficulty: 2,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'src/data/michaelHallDailyCards.ts',
    route: '#michael-hall-daily-gym',
    component: MichaelHallDailyGym,
    status: 'beta',
    sourceValidation: 'placeholder',
    navLabel: 'אימון משמעות יומי',
    icon: 'NS',
  },
  {
    id: 'blueprint',
    title: 'בונה צעדים',
    shortDescription: 'הפיכת כוונה עמומה לתוכנית ביצוע עם צעד ראשון ו-Plan B',
    theoryFamily: 'meta-model',
    skillTrained: 'הגדרת תוצאה ופירוק פעולה עמומה',
    difficulty: 2,
    desktopSupport: 'full',
    mobileSupport: 'partial',
    dataSource: 'packs/blueprint.json',
    route: '#blueprint',
    component: BlueprintPage,
    status: 'production',
    sourceValidation: 'verified',
    navLabel: 'בונה צעדים',
    icon: '🏗️',
  },
  {
    id: 'gforce-clinic',
    title: 'קליניקת G-Force · לגלות את המפה',
    shortDescription: 'משחק מטפל מול מטופל בדיוני: שאלות מסתעפות, מידע חושי ומפת תמונות שנחשפת מתוך השיחה',
    theoryFamily: 'gforce',
    skillTrained: 'בחירת שאלות לפי כיוון טיפולי, בירור חסמים ומעבר מתיאור כללי לחוויה קונקרטית',
    difficulty: 3,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'src/features/gforce/clinicCaseEngine.ts',
    route: '#gforce-clinic',
    component: GForceClinicPage,
    status: 'beta',
    sourceValidation: 'verified',
    navLabel: 'קליניקת G-Force',
    icon: '🧩',
  },
  {
    id: 'gforce-manual-map',
    title: 'מפת פעולות אישית · כלי ישן',
    shortDescription: 'עורך מפה ידני שנשאר זמין למי שכבר שמר מפה במכשיר',
    theoryFamily: 'gforce',
    skillTrained: 'עריכת שלבי פעולה ידנית',
    difficulty: 2,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'src/features/gforce/GForceActionMapPage.tsx + localStorage',
    route: '#gforce-manual-map',
    component: GForceActionMapPage,
    status: 'beta',
    sourceValidation: 'verified',
    navLabel: 'מפת פעולות ידנית',
    icon: '🗺️',
  },
  {
    id: 'prismlab',
    title: 'מעבדת פריזמות',
    shortDescription: 'משפט אחד, עדשה אחת ושאלת בירור לפי שכבה רלוונטית',
    theoryFamily: 'prisms',
    skillTrained: 'בחירת נקודת בירור לפי המקרה',
    difficulty: 3,
    desktopSupport: 'full',
    mobileSupport: 'partial',
    // E/B/C/V/I scan is Dilts-style logical levels mislabeled "Breen" in the
    // legacy data — pending source validation (audit §4.2).
    dataSource: 'packs/prisms.json + packs/logical-levels.json',
    route: '#prismlab',
    component: PrismLabPage,
    status: 'beta',
    sourceValidation: 'placeholder',
    navLabel: 'מעבדת פריזמות',
    icon: '🔍',
  },
  {
    id: 'valueslab',
    title: 'מעבדת ערכים ואילוצים',
    shortDescription: '"אני רוצה ___ אבל ___" — מיפוי אילוצים סמויים, התנגשויות ובחירת צעד כשיש תנאים מתנגשים',
    theoryFamily: 'values-criteria',
    skillTrained: 'היררכיית קריטריונים וזיהוי קונפליקט ערכים',
    difficulty: 3,
    desktopSupport: 'full',
    mobileSupport: 'partial',
    dataSource: 'packs/values-constraints.json',
    route: '#valueslab',
    component: ValuesLabPage,
    status: 'beta',
    sourceValidation: 'verified',
    navLabel: 'מעבדת ערכים',
    icon: '💎',
    mobileFallback: {
      why: 'מפת שתי הקומות המלאה צריכה מסך רחב; בנייד עובדים במצב אשף — כרטיס אחד בכל פעם.',
      stillCanDo: 'לדרג כרטיסי תרחיש באשף, לבדוק את המפה ולבחור צעד להמשך.',
    },
  },
  {
    id: 'beliefs-reality-lab',
    title: 'מעבדת אמונות ומציאות',
    shortDescription:
      'קח משפט שתפס אותך, פתח אותו למפה, ובנה ניסוי קטן במקום להילחם במחשבה.',
    theoryFamily: 'cbt-beliefs',
    skillTrained: 'זיהוי מחשבות, הרחבת מפות, בדיקת ניבויים וחקירת אמונות',
    difficulty: 2,
    desktopSupport: 'full',
    mobileSupport: 'partial',
    dataSource: 'packs/cbt-core.json + packs/cbt-practice.json',
    route: '#beliefs-reality-lab',
    component: BeliefsRealityLab,
    status: 'beta',
    sourceValidation: 'placeholder',
    navLabel: 'אמונות ומציאות',
    icon: 'CBT',
    mobileFallback: {
      why:
        'המעבדה המלאה זמינה במחשב כי היא צריכה מרחב עבודה רחב: מפה, שאלות, ניסוי והיסטוריה באותו מסך. בנייד אפשר להמשיך עם שאלות קצרות, תרגול יומי ושמירת תובנות.',
      stillCanDo:
        'להמשיך בתרגול קצר, לפתוח יומן מחשבה מקוצר או לשמור משפט לבדיקה מאוחרת במחשב.',
    },
  },
  {
    id: 'about',
    title: 'על הפרויקט',
    shortDescription: 'מה לומדים כאן, איך עובדים ומה הגבולות של הכלי',
    theoryFamily: 'dashboard',
    skillTrained: '—',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'static',
    route: '#about',
    component: AboutPage,
    status: 'production',
    sourceValidation: 'verified',
    navLabel: 'על הפרויקט',
    icon: 'ℹ️',
  },
  {
    id: 'feedback',
    title: 'משוב ושיתוף',
    shortDescription: 'לכתוב מה עבד ואיפה נתקעתם, או לשלוח את האפליקציה הלאה',
    theoryFamily: 'dashboard',
    skillTrained: '—',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'api/feedback.mjs',
    route: '#feedback',
    component: FeedbackPage,
    status: 'production',
    sourceValidation: 'verified',
    navLabel: 'משוב ושיתוף',
    icon: '✉️',
  },
  {
    id: 'legacy-tools',
    title: 'כלים שמורים',
    shortDescription: 'כלים נוספים וארכיון תרגילים',
    theoryFamily: 'dashboard',
    skillTrained: 'תרגול משלים של מבנה, הקשר וניסוח',
    difficulty: 1,
    desktopSupport: 'full',
    mobileSupport: 'full',
    dataSource: 'legacy static html/js/data/assets restored from origin/main',
    route: '#legacy-tools',
    component: LegacyToolsPage,
    status: 'production',
    sourceValidation: 'verified',
    navLabel: 'כלים שמורים',
    icon: '🧰',
  },
  { id: 'breen-lab', title: 'ברין: טבלה ושלשות', shortDescription: 'טבלת עבודה, משפחות תבניות והרחבת זהות', theoryFamily: 'meta-model', skillTrained: 'הבחנה בין שלשות', difficulty: 3, desktopSupport: 'full', mobileSupport: 'full', dataSource: 'historical authored exercises + advanced labs', route: '#breen-lab', component: BreenLab, status: 'beta', sourceValidation: 'placeholder', navLabel: 'ברין: טבלה ושלשות', icon: '🧩' },
  { id: 'practice-triples-radar', title: 'רדאר שלשות', shortDescription: 'הבחנה בין תבניות קרובות בשיחה', theoryFamily: 'meta-model', skillTrained: 'זיהוי שורה ותבנית', difficulty: 3, desktopSupport: 'full', mobileSupport: 'full', dataSource: 'historical authored exercises + advanced labs', route: '#practice-triples-radar', component: TriplesRadar, status: 'beta', sourceValidation: 'placeholder', navLabel: 'רדאר שלשות', icon: '🎯' },
  { id: 'identity-lab', title: 'זהות ומרחב אפשרויות', shortDescription: 'איך הגדרה עצמית משנה את הנתיבים הנתפסים', theoryFamily: 'logical-levels', skillTrained: 'הפרדה בין זהות, מעשה ומחיר פנימי', difficulty: 2, desktopSupport: 'full', mobileSupport: 'full', dataSource: 'historical authored exercises + advanced labs', route: '#identity-lab', component: IdentityLab, status: 'beta', sourceValidation: 'placeholder', navLabel: 'זהות ומרחב אפשרויות', icon: '🪞' },
  { id: 'sentence-map', title: 'מפת המשפט', shortDescription: 'חוץ, פנים וקשר בשיחה', theoryFamily: 'prisms', skillTrained: 'בחירת שכבת בירור', difficulty: 2, desktopSupport: 'full', mobileSupport: 'full', dataSource: 'historical authored exercises + advanced labs', route: '#sentence-map', component: SentenceMap, status: 'beta', sourceValidation: 'placeholder', navLabel: 'מפת המשפט', icon: '🗺️' },
  { id: 'practice-wizard', title: 'גשר רגש–שפה', shortDescription: 'חיבור חוויה פנימית לאירוע חיצוני', theoryFamily: 'sensory', skillTrained: 'ניסוח בהלימה', difficulty: 2, desktopSupport: 'full', mobileSupport: 'full', dataSource: 'historical authored exercises + advanced labs', route: '#practice-wizard', component: FeelingBridge, status: 'beta', sourceValidation: 'placeholder', navLabel: 'גשר רגש–שפה', icon: '🌉' },
];

export function getFeature(id: string): FeatureDef | undefined {
  return FEATURES.find((f) => f.id === id);
}

export function isValidFeatureId(id: string): boolean {
  return FEATURES.some((f) => f.id === id);
}
