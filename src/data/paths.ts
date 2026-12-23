import type { IconName } from '../components/Icon';

export interface PathStep {
  featureId: string;
  /** What this step adds to the one before it. */
  gain: string;
}

export interface LearningPath {
  id: string;
  title: string;
  who: string;
  icon: IconName;
  steps: readonly PathStep[];
}

// Four reasons people arrive. Each step uses what the previous one trained.
export const PATHS: readonly LearningPath[] = [
  { id: 'communicate', title: 'לתקשר טוב יותר', who: 'שיחות בבית, בעבודה ובלימודים. בלי ידע מוקדם.', icon: 'talk',
    steps: [
      { featureId: 'levers-lab', gain: 'לראות איך מילה אחת משנה את מה שהאחר חווה' },
      { featureId: 'conversation', gain: 'לבחור תגובה בתוך סיטואציה מוכרת' },
      { featureId: 'rupture-workshop', gain: 'לתקן כשהשיחה מתפוצצת' },
      { featureId: 'bridge', gain: 'לצאת ממסרים סותרים' },
      { featureId: 'blueprint', gain: 'להפוך את מה שלמדתם לצעד אחד השבוע' },
    ] },
  { id: 'practise', title: 'לתרגל', who: 'למדתם מטה-מודל ורוצים שזה יעבוד בזמן אמת.', icon: 'lens',
    steps: [
      { featureId: 'daily-set', gain: 'להתחמם: זיהוי ושאלה בשש דקות' },
      { featureId: 'practice', gain: 'לזהות מהר מה גלוי ומה מסתתר' },
      { featureId: 'guided-meta-gym', gain: 'לבחור שאלה לפי מטרת השיחה' },
      { featureId: 'conversation', gain: 'להשתמש בשאלות בתוך שיחה' },
      { featureId: 'sleight-workshop', gain: 'לאתגר אמונה בלי לאבד קשר' },
    ] },
  { id: 'therapist', title: 'כלים למטפל', who: 'מטפלים, מאמנים ומנחים שרוצים עוד מהלכים בחדר.', icon: 'compass',
    steps: [
      { featureId: 'levers-lab', gain: 'לראות מה הטון, הקצב והדיוק שלכם עושים לתמונה' },
      { featureId: 'framing', gain: 'למפות את האדם לפני שמאתגרים' },
      { featureId: 'gforce-clinic', gain: 'לתשאל מטופל בדיוני לפי כיוון' },
      { featureId: 'hidden-belief-xray', gain: 'לנסח השערה על מה שמחבר בין המשפטים' },
      { featureId: 'rupture-workshop', gain: 'לתקן קרע בקשר' },
    ] },
  { id: 'theory', title: 'להבין את התיאוריה', who: 'רוצים לדעת איך זה בנוי ומאיפה זה בא.', icon: 'layers',
    steps: [
      { featureId: 'categories', gain: 'שלוש משפחות ואחת-עשרה תבניות' },
      { featureId: 'levers-lab', gain: 'לראות את התבניות פועלות על תמונה' },
      { featureId: 'ideas', gain: 'חומסקי, גרייס, CBT ו־AI בתוך רגעים מהיום' },
      { featureId: 'prismlab', gain: 'רמות לוגיות: על איזו שכבה המשפט יושב' },
      { featureId: 'about', gain: 'מקורות, ראיות וגבולות' },
    ] },
];
