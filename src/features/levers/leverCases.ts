import type { Action, ActionZone, Inner, InnerZone, WordKind } from './leverEngine';

export interface WordLever {
  kind: WordKind;
  /** What the word is called in the Meta Model. */
  pattern: string;
  /** The question that moves this lever. */
  question: string;
  notches: readonly [string, string, string];
}

/** [sharp, soft] wording of the same move. */
type Line = readonly [string, string];

export interface LeverCase {
  id: string;
  label: string;
  person: string;
  /** The short sentence that repeats in the person's head. */
  innerVoice: string;
  /** Sentence template: {0} {1} {2} are the word levers. */
  template: string;
  words: readonly [WordLever, WordLever, WordLever];
  lines: { withGeneral: Line; withPrecise: Line; challengeGeneral: Line; challengePrecise: Line };
  replies: Record<ActionZone, string>;
  says: Record<InnerZone, string>;
}

export const LEVER_CASES: readonly LeverCase[] = [
  {
    id: 'work', label: 'בעבודה', person: 'דני', innerVoice: 'לא סופרים אותי',
    template: '{0} {1} {2}.',
    words: [
      { kind: 'who', pattern: 'כמת כולל', question: 'אף אחד? מי למשל?', notches: ['אף אחד', 'רוב הצוות', 'המנהל שלי'] },
      { kind: 'what', pattern: 'פועל לא מפורט', question: 'מה הוא עשה שבו הרגשת שלא סופרים אותך?', notches: ['לא סופר אותי', 'לא מתייחס אליי', 'לא ענה על שתי ההודעות שלי'] },
      { kind: 'when', pattern: 'הכללה בזמן', question: 'אף פעם? מתי זה קרה לאחרונה?', notches: ['אף פעם', 'הרבה פעמים', 'השבוע'] },
    ],
    lines: {
      withGeneral: ['טוב, קשה לך בעבודה.', 'נשמע שממש לא קל לך שם.'],
      withPrecise: ['כתבת למנהל פעמיים והוא לא ענה.', 'כתבת לו פעמיים, חיכית, ולא הגיעה תשובה. זה השאיר אותך לבד עם זה.'],
      challengeGeneral: ['אתה מגזים. ברור שסופרים אותך.', 'יכול להיות שיש גם צד אחר לסיפור?'],
      challengePrecise: ['מי בדיוק? תן לי שם אחד.', 'כשאתה אומר "אף אחד", מי האדם הראשון שאתה רואה מולך?'],
    },
    replies: {
      closed: 'עזוב. גם אתה לא מבין.',
      guarded: 'אולי. לא יודע.',
      heard: 'כן. בדיוק ככה זה מרגיש.',
      vague: 'כן... הכול שם קשה.',
      opening: 'רגע. בעצם זה המנהל. רונית דווקא שאלה מה שלומי.',
    },
    says: {
      flooded: 'אף אחד לא סופר אותי אף פעם. אין לי מה לחפש שם.',
      pressed: 'רוב הזמן לא מתייחסים אליי, ואני כבר בקושי מדבר.',
      room: 'המנהל לא ענה לי השבוע. זה פגע בי, ואני רוצה לברר למה.',
      detached: 'לא משנה. עבודה זה עבודה.',
    },
  },
  {
    id: 'couple', label: 'בזוגיות', person: 'רון', innerVoice: 'היא לא אוהבת אותי',
    template: 'היא {0} {1}, {2}.',
    words: [
      { kind: 'when', pattern: 'כמת כולל', question: 'תמיד? היה ערב אחד אחר?', notches: ['תמיד', 'לפעמים', 'אתמול בערב'] },
      { kind: 'what', pattern: 'פועל לא מפורט', question: 'איך היא התעלמה? מה ראית?', notches: ['התעלמה ממני', 'לא הקשיבה לי', 'הסתכלה בטלפון כשדיברתי'] },
      { kind: 'meaning', pattern: 'שקילות מורכבת', question: 'איך זה שהסתכלה בטלפון אומר שהיא לא אוהבת?', notches: ['וזה אומר שהיא לא אוהבת אותי', 'ואני מפרש את זה כחוסר אהבה', 'ועוד לא שאלתי אותה מה קרה'] },
    ],
    lines: {
      withGeneral: ['כן, זוגיות זה קשה.', 'אני שומע כמה זה כואב לך.'],
      withPrecise: ['היא הסתכלה בטלפון ונפגעת.', 'דיברת, היא הסתכלה בטלפון, ובפנים משהו נסגר.'],
      challengeGeneral: ['אתה סתם רגיש.', 'ייתכן שיש לזה עוד הסבר?'],
      challengePrecise: ['טלפון שווה לא אוהבת? זה מה שאתה אומר?', 'איך הטלפון הפך אצלך ל"היא לא אוהבת אותי"?'],
    },
    replies: {
      closed: 'יופי, אז עכשיו אני הבעיה.',
      guarded: 'לא יודע מה אתה רוצה שאגיד.',
      heard: 'כן. נסגר לי הגרון ברגע הזה.',
      vague: 'כואב, כן. הכול כואב.',
      opening: 'לא חשבתי על זה. היא חיכתה להודעה מאמא שלה.',
    },
    says: {
      flooded: 'היא תמיד מתעלמת ממני. היא לא אוהבת אותי, נגמר.',
      pressed: 'שוב הטלפון. אני כבר יודע איך הערב הזה ייגמר.',
      room: 'אתמול היא הסתכלה בטלפון כשדיברתי. נפגעתי, ואני רוצה לשאול אותה.',
      detached: 'אין לי ציפיות. ככה זה.',
    },
  },
  {
    id: 'study', label: 'בלימודים', person: 'נועם', innerVoice: 'אני כישלון',
    template: 'אני {0} להצליח {1}, {2}.',
    words: [
      { kind: 'choice', pattern: 'אופרטור מודאלי', question: 'מה יקרה אם לא? ומה אתה רוצה?', notches: ['חייב', 'רוצה', 'בוחר לנסות'] },
      { kind: 'when', pattern: 'כמת כולל', question: 'בכל מבחן? איזה מבחן עומד מולך עכשיו?', notches: ['בכל מבחן', 'ברוב המבחנים', 'במבחן של יום חמישי'] },
      { kind: 'meaning', pattern: 'שקילות מורכבת', question: 'איך ציון אחד הופך להיות מי שאתה?', notches: ['אחרת אני כישלון', 'אחרת אתאכזב מעצמי', 'ואם לא אצליח, אבדוק מה היה חסר לי'] },
    ],
    lines: {
      withGeneral: ['מבחנים זה מלחיץ, מה לעשות.', 'נשמע שאתה נושא הרבה על הגב.'],
      withPrecise: ['יש מבחן ביום חמישי ואתה בלחץ.', 'יום חמישי מתקרב, וזה מרגיש כאילו כולך נבחן שם.'],
      challengeGeneral: ['שטויות, אתה לא כישלון.', 'אולי אפשר להסתכל על זה גם אחרת?'],
      challengePrecise: ['מי קבע שציון אחד זה אתה?', 'אם חבר טוב היה נכשל ביום חמישי, גם הוא היה כישלון?'],
    },
    replies: {
      closed: 'קל לך להגיד.',
      guarded: 'כולם אומרים לי את זה.',
      heard: 'כן. כאילו אם אפול, לא יישאר כלום.',
      vague: 'כן, קשה. לא יודע ממה להתחיל.',
      opening: 'חבר? לא. הייתי אומר לו לנוח ולנסות שוב.',
    },
    says: {
      flooded: 'אני חייב להצליח בכל מבחן, אחרת אני כישלון.',
      pressed: 'אם גם הפעם לא ילך, אני לא יודע מה אעשה.',
      room: 'יש לי מבחן ביום חמישי. אני רוצה להצליח, ואני יודע במה להתחיל.',
      detached: 'לא אכפת לי מהמבחן הזה.',
    },
  },
  {
    id: 'parent', label: 'בבית', person: 'אבי', innerVoice: 'אני אבא גרוע',
    template: 'הבן שלי {0} {1}, {2}.',
    words: [
      { kind: 'when', pattern: 'כמת כולל', question: 'אף פעם? מתי זה כן קרה?', notches: ['אף פעם', 'בדרך כלל', 'הבוקר'] },
      { kind: 'what', pattern: 'פועל לא מפורט', question: 'לא מקשיב? מה ביקשת, ומה הוא עשה?', notches: ['לא מקשיב לי', 'לא עושה מה שביקשתי', 'לא אסף את המשחקים כשביקשתי'] },
      { kind: 'meaning', pattern: 'שקילות מורכבת', question: 'איך משחקים על הרצפה הופכים לאבא גרוע?', notches: ['וזה אומר שאני אבא גרוע', 'ואני מרגיש שאני לא מצליח איתו', 'ואני מחפש דרך אחרת לבקש'] },
    ],
    lines: {
      withGeneral: ['כן, ילדים זה לא פשוט.', 'נשמע שאתה מתאמץ מאוד, ונגמר לך הכוח.'],
      withPrecise: ['ביקשת שיאסוף והוא לא אסף.', 'ביקשת, הוא המשיך לשחק, ועמדת שם לבד מול הרצפה.'],
      challengeGeneral: ['אתה עושה מזה סיפור.', 'אולי זה פשוט הגיל?'],
      challengePrecise: ['אבא גרוע בגלל משחקים על הרצפה?', 'מתי השבוע ביקשת ממנו משהו והוא כן עשה?'],
    },
    replies: {
      closed: 'אין לך ילדים, נכון?',
      guarded: 'כן, כולם אומרים שזה עובר.',
      heard: 'בדיוק. עמדתי שם והרגשתי אוויר.',
      vague: 'כן. עייף, זהו.',
      opening: 'אתמול הוא ערך איתי שולחן. ביקשתי ממנו לפני שהתחיל לשחק.',
    },
    says: {
      flooded: 'הוא אף פעם לא מקשיב לי. אני אבא גרוע.',
      pressed: 'עוד בוקר כזה, ואני כבר יודע שאצעק.',
      room: 'הבוקר הוא לא אסף כשביקשתי. מחר אבקש לפני שהוא מתחיל לשחק.',
      detached: 'שיעשה מה שהוא רוצה.',
    },
  },
  {
    id: 'friends', label: 'עם חברים', person: 'יואב', innerVoice: 'אני מיותר',
    template: 'החברים שלי {0} {1}, {2}.',
    words: [
      { kind: 'when', pattern: 'כמת כולל', question: 'תמיד? מתי כן הזמינו אותך?', notches: ['תמיד', 'הרבה פעמים', 'אתמול'] },
      { kind: 'what', pattern: 'פועל לא מפורט', question: 'משאירים אותך בחוץ? מה ראית?', notches: ['משאירים אותי בחוץ', 'נפגשים בלעדיי', 'ישבו שלושתם יחד, וראיתי תמונה'] },
      { kind: 'meaning', pattern: 'קריאת מחשבות', question: 'איך אתה יודע מה הם חשבו עליך?', notches: ['כי אני סתם מכביד עליהם', 'ואני מנחש שלא רצו אותי', 'ואני לא יודע אם חשבו להזמין'] },
    ],
    lines: {
      withGeneral: ['קורה. לא נורא.', 'לא נעים להרגיש בחוץ.'],
      withPrecise: ['ראית תמונה שלהם ולא היית שם.', 'גללת, ופתאום ראית אותם יחד. ואף אחד לא אמר לך.'],
      challengeGeneral: ['אתה סתם מדמיין.', 'אולי לזה יש סיבה אחרת?'],
      challengePrecise: ['הם אמרו לך שאתה מכביד?', 'מי מהשלושה יענה לך הכי בכנות, אם תשאל?'],
    },
    replies: {
      closed: 'טוב, שכח שאמרתי.',
      guarded: 'אולי. לא בא לי להיכנס לזה.',
      heard: 'כן. הבטן התהפכה לי מתמונה אחת.',
      vague: 'כן, לא נעים.',
      opening: 'גיא. הוא דווקא כתב לי לפני שבוע, ולא עניתי.',
    },
    says: {
      flooded: 'החברים שלי תמיד משאירים אותי בחוץ. אני סתם מכביד עליהם.',
      pressed: 'אם אשאל, אשמע מסכן. אם לא אשאל, אשתגע.',
      room: 'שלושה חברים ישבו אתמול. זה צבט, ואני אכתוב לגיא.',
      detached: 'ממילא לא היה לי כוח לצאת.',
    },
  },
  {
    id: 'help', label: 'מול בקשת עזרה', person: 'סמי', innerVoice: 'אני חייב להסתדר לבד',
    template: 'אני {0} לבקש עזרה {1}, {2}.',
    words: [
      { kind: 'choice', pattern: 'אופרטור מודאלי', question: 'לא יכול? מה יקרה אם כן?', notches: ['לא יכול', 'לא רגיל', 'מתלבט אם'] },
      { kind: 'who', pattern: 'חוסר אינדקס ייחוס', question: 'מאף אחד? ממי זה הכי פחות מפחיד?', notches: ['מאף אחד', 'מאנשים בעבודה', 'מרותי בעניין הדוח'] },
      { kind: 'meaning', pattern: 'סיבה ותוצאה', question: 'איך בקשה אחת גורמת לאנשים לחשוב שאתה חלש?', notches: ['כי יחשבו שאני חלש', 'כי אני חושש ממה שיגידו', 'כי עוד לא יצא לי לנסות'] },
    ],
    lines: {
      withGeneral: ['כן, לא נעים לבקש.', 'נשמע שאתה מחזיק הרבה לבד.'],
      withPrecise: ['הדוח תקוע ולא ביקשת עזרה.', 'שלושה ערבים על הדוח, לבד, ואף אחד לא יודע.'],
      challengeGeneral: ['פשוט תבקש, מה הבעיה?', 'אולי לא יחשבו כלום?'],
      challengePrecise: ['מי בדיוק יחשוב שאתה חלש?', 'כשרותי ביקשה ממך עזרה, מה חשבת עליה?'],
    },
    replies: {
      closed: 'אם זה היה פשוט, הייתי מבקש.',
      guarded: 'אולי. בינתיים אני מסתדר.',
      heard: 'כן. אפילו בבית לא סיפרתי.',
      vague: 'כן, ככה אני.',
      opening: 'עליה? שהיא רצינית. לא עלה לי בראש חלשה.',
    },
    says: {
      flooded: 'אני לא יכול לבקש עזרה מאף אחד. יחשבו שאני חלש.',
      pressed: 'עוד לילה אחד ואני מסיים. חייב.',
      room: 'הדוח תקוע. אשאל את רותי מחר על הסעיף השלישי.',
      detached: 'אני בסדר. תמיד הסתדרתי.',
    },
  },
];

export function sentenceOf(item: LeverCase, notches: readonly number[]): string {
  return item.template.replace(/\{(\d)\}/g, (_, i: string) => item.words[Number(i)].notches[notches[Number(i)]]);
}

export function lineFor(item: LeverCase, action: Action): string {
  const precise = action.precision >= 0.5;
  const pair = action.stance >= 0.5
    ? (precise ? item.lines.challengePrecise : item.lines.challengeGeneral)
    : (precise ? item.lines.withPrecise : item.lines.withGeneral);
  return pair[action.tone >= 0.5 ? 1 : 0];
}

export const ACTION_WHY: Record<ActionZone, { title: string; text: string }> = {
  closed: { title: 'העולם נסגר', text: 'אתגור חד או מהיר בלי קשר מתקבל כהתקפה. האדם מגן על המשפט, והמשפט מתחזק. רככו את הטון או האטו.' },
  guarded: { title: 'האדם נזהר', text: 'אין עדיין מספיק קשר. נסו טון רך יותר, קצב איטי יותר, או רגע אחד של להיות איתו לפני האתגור.' },
  heard: { title: 'האדם הרגיש שמבינים אותו', text: 'הקשר חזק, אבל התמונה כמעט לא זזה. זה מקום טוב להוסיף אתגור עדין ומדויק.' },
  vague: { title: 'נעים, אבל מעורפל', text: 'משפט כללי מחזיר תשובה כללית. העלו את הדיוק: מי, מה בדיוק, מתי.' },
  opening: { title: 'התמונה נפתחת', text: 'יש קשר, והאתגור מכוון לפרט אחד. האדם בודק את התמונה שלו בעצמו.' },
};

export const INNER_INVITES: Record<InnerZone, { title: string; text: string; question: string; action: Action }> = {
  flooded: { title: 'הצפה: קודם להאט', text: 'התמונה קרובה, הקול חזק והגוף כבד. שאלה מאתגרת עכשיו תישמע כמו עוד לחץ.',
    question: 'אני כאן. מה הכי כבד ברגע הזה?', action: { stance: 0.1, precision: 0.3, tone: 0.95, pace: 0.95 } },
  pressed: { title: 'לחץ: לדייק בעדינות', text: 'יש מעט מקום. פרט אחד קטן יכול להקטין את התמונה.',
    question: 'מתי זה קרה בפעם האחרונה? מה בדיוק ראית?', action: { stance: 0.4, precision: 0.85, tone: 0.85, pace: 0.8 } },
  room: { title: 'מרחב: אפשר לאתגר', text: 'האדם רואה את המצב ולא טובע בו. אפשר לבדוק אמונה או לבחור צעד.',
    question: 'מה עוד זה יכול להגיד? ומה תרצה לעשות עם זה?', action: { stance: 0.7, precision: 0.9, tone: 0.9, pace: 0.85 } },
  detached: { title: 'ניתוק: להתקרב לאט', text: 'שקט אינו תמיד רגיעה. כשהתמונה רחוקה והגוף לא מורגש, ייתכן שהאדם התרחק מהחוויה.',
    question: 'כשאתה אומר "לא משנה", מה אתה שם לב שקורה בגוף?', action: { stance: 0.2, precision: 0.6, tone: 0.9, pace: 0.9 } },
};

export const START_ACTION: Action = { stance: 0.8, precision: 0.2, tone: 0.2, pace: 0.2 };
export const START_INNER: Inner = { picture: 0.9, light: 0.15, voice: 0.9, weight: 0.85 };
