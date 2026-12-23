// Word-level cues for a sentence the learner brings, and for the reply they write.
// Runs in the browser. It matches words only; it does not understand meaning, tone or context,
// so every line is worded as something to consider and there is no score.
import type { WordKind } from '../features/levers/leverEngine';

export interface Cue { id: string; word: string; start: number; kind: WordKind; pattern: string; open: string; question: string }

const word = (body: string) => new RegExp(`(?<![א-ת])(?:[ושה])?(?:${body})(?![א-ת])`);

const RULES: readonly (Omit<Cue, 'word' | 'start'> & { match: RegExp; weak?: boolean })[] = [
  { id: 'when', kind: 'when', pattern: 'הכללה בזמן', match: word('תמיד|אף פעם|לעולם לא|כל הזמן|כל פעם|שוב'),
    open: 'מתי זה באמת קרה, ומתי לא', question: 'מתי זה קרה בפעם האחרונה?' },
  { id: 'who', kind: 'who', pattern: 'הכללה על אנשים', match: word('כולם|כולן|אף אחד|אף אחת|אנשים|אומרים'),
    open: 'על מי בדיוק מדובר', question: 'על מי חשבת כשאמרת את זה?' },
  { id: 'choice', kind: 'choice', pattern: 'חובה או אי-אפשרות', match: word('חייבת?|חייבים|מוכרחה?|מוכרחים|צריכ(?:ה|ים)|צריך|אי אפשר|אסור|לא יכול(?:ה|ים)?'),
    open: 'מה קורה אם לא, ומי קבע', question: 'מה יקרה אם זה יהיה אחרת?' },
  { id: 'cause', kind: 'meaning', pattern: 'סיבה ותוצאה', match: word('בגלל(?:ך|כם|י|ו|ה|נו|ם)?|גרמתם?|גורם לי|גורמת לי|עושה לי|עושה אותי|הורס(?:ת)? לי|מוציאה? אותי'),
    open: 'מה קרה באמצע, בין המעשה להרגשה', question: 'מה הדבר שהכי השפיע?' },
  { id: 'mind', kind: 'meaning', pattern: 'קריאת מחשבות', match: word('לא אכפת|לא תבין|לא תביני|לא תבינו|לא מבין|לא מבינה|לא מבינים|את רק רוצה|אתה רק רוצה|בטח חושב(?:ת|ים)?|ברור ש[א-ת]+'),
    open: 'איך יודעים מה האחר חושב או מרגיש', question: 'מה ראית או שמעת שנראה ככה?' },
  { id: 'means', kind: 'meaning', pattern: 'דבר אחד שווה דבר אחר', match: word('סימן ש[א-ת]+|זה אומר ש[א-ת]+|אם היית (?:אוהב|אוהבת|רוצה)'),
    open: 'איך דבר אחד נעשה הוכחה לדבר אחר', question: 'איך זה מתחבר אצלך?' },
  { id: 'label', kind: 'meaning', pattern: 'תווית על אדם', match: word('אגואיסטי?ת?|עצלן|עצלנית|ילדותית?|אנוכית?|לא אמינה?|לא רצינית?|לסמוך עלי(?:ך|כם)|אי אפשר לסמוך'),
    open: 'איזה מעשה הפך לתווית', question: 'איזה רגע גרם להרגיש ככה?' },
  { id: 'compare', kind: 'what', pattern: 'השוואה בלי בסיס', match: word('יותר|הכי|פחות|עדיף'),
    open: 'לעומת מה', question: 'לעומת מה?' },
  { id: 'vague', kind: 'what', weak: true, pattern: 'מילה פתוחה', match: word('זה|ככה|משהו|דברים|עזוב|עזבי|כלום'),
    open: 'למה בדיוק הכוונה', question: 'למה בדיוק הכוונה?' },
];

export function findCues(sentence: string): Cue[] {
  const found = RULES.flatMap(({ match, weak, ...rule }) => {
    const hit = match.exec(sentence);
    return hit ? [{ ...rule, word: hit[0], start: hit.index, weak }] : [];
  });
  const strong = found.filter((cue) => !cue.weak);
  return (strong.length ? strong : found)
    .sort((a, b) => a.start - b.start || b.word.length - a.word.length)
    // Two rules may share words ("אי אפשר" and "אי אפשר לסמוך"); keep the first, longer one.
    .filter((cue, i, list) => !list.slice(0, i).some((prev) => cue.start < prev.start + prev.word.length))
    .slice(0, 4)
    .map(({ weak: _weak, ...cue }) => cue);
}

export type Intent = 'understand' | 'attune' | 'ask';
export const INTENTS: readonly { id: Intent; title: string; how: string; starter: string }[] = [
  { id: 'attune', title: 'להראות ששמעתי', how: 'אמרו מה שמעתם שקרה או כאב. בלי לתקן ובלי לפתור.', starter: 'אני שומע שהיה לך ' },
  { id: 'understand', title: 'להבין', how: 'שאלה אחת, על המילה הכי פתוחה.', starter: '' },
  { id: 'ask', title: 'לבקש או לשים גבול', how: 'מה קרה, מה זה עשה לכם, ומה אתם מבקשים.', starter: 'כשזה קרה, הרגשתי ' },
];

export interface Note { id: string; good: boolean; text: string }

const COMMON = new Set(['אני', 'אתה', 'אתם', 'הוא', 'היא', 'הם', 'לא', 'כן', 'זה', 'זאת', 'של', 'על', 'עם', 'את', 'גם', 'רק', 'כי', 'אם', 'מה', 'שלי', 'שלך', 'אותי', 'אותך', 'לי', 'לך', 'היה', 'היית', 'אבל', 'כל', 'אף', 'פעם', 'אפשר', 'יכול', 'יכולה', 'צריך', 'צריכה', 'תמיד', 'כולם', 'אנחנו', 'משהו', 'ככה']);
const wordsOf = (text: string) => text.match(/[א-ת]{3,}/g) ?? [];

/** What the words of a reply may do. Order: what works first. */
export function readReply(reply: string, said: string, intent: Intent): Note[] {
  const text = reply.trim();
  if (text.length < 4) return [];
  const notes: Note[] = [];
  const add = (id: string, good: boolean, line: string) => notes.push({ id, good, text: line });
  const theirs = new Set(wordsOf(said).filter((w) => !COMMON.has(w)));
  const echo = wordsOf(text).filter((w) => theirs.has(w)).sort((a, b) => b.length - a.length)[0];
  const questions = (text.match(/\?/g) ?? []).length;
  const own = word('אני|לי|הרגשתי|נפגעתי|רציתי|אותי').test(text);
  const absolute = word('תמיד|אף פעם|כל הזמן|כולם|אף אחד').exec(text);

  if (echo) add('echo', true, `השתמשתם במילה שלהם, ״${echo}״. זה סימן ששמעתם.`);
  if (questions === 1) add('question', true, 'יש שאלה אחת, ויש מקום לתשובה.');
  if (intent === 'ask' && own) add('own', true, 'דיברתם על מה שקרה לכם.');

  if (word('תירגעי?|תירגעו|להירגע|לא נורא|אל תדאגי?|שטויות|סתם|מגזימ(?:ה|ים)?|מגזים|רגישה? מדי').test(text)) add('dismiss', false, 'יש כאן מילה שיכולה להישמע כאילו מה שהם מרגישים מוגזם.');
  if (word('למה|מדוע').test(text)) add('why', false, '״למה״ נשמע לפעמים כמו דרישה להצטדק. אפשר לנסות ״מה קרה ש...״.');
  if (absolute) add('absolute', false, `גם אצלכם יש הכללה: ״${absolute[0]}״. מה הרגע האחד שהתכוונתם אליו?`);
  if (word('אתה צריך|את צריכה|אתה חייב|את חייבת|כדאי לך|פשוט ת[א-ת]+').test(text)) add('advice', false, 'יש כאן עצה. האם ביקשו אותה?');
  if (word('אבל').test(text)) add('but', false, '״אבל״ מוחק לפעמים את מה שבא לפניו. אפשר לשים שם נקודה.');
  if (/^(?:ו?גם )?(?:אתה|את|אתם)(?![א-ת])/.test(text) && intent !== 'attune') add('you', false, 'התגובה נפתחת ב״אתה״ או ״את״. מה קורה אם פותחים במה שראיתם?');
  if (questions > 2) add('many', false, 'כמה שאלות ברצף יכולות להרגיש כמו חקירה. איזו מהן הכי חשובה?');
  if (intent === 'understand' && questions === 0) add('no-question', false, 'רציתם להבין, ואין כאן עדיין שאלה.');
  if (intent === 'ask' && !own) add('no-own', false, 'רציתם לבקש. מה אתם צריכים, במילים שלכם?');
  if (text.split(/\s+/).length > 35) add('long', false, 'זה ארוך לרגע טעון. מה המשפט האחד שחייב להיאמר?');
  return notes;
}

export type Stop = 'crisis' | 'violence';
/** The exercise stops here: a better sentence is not what these moments need. */
export function mustStop(text: string): Stop | null {
  if (/להתאבד|אובדני|(?:רוצה|בא לי|עדיף) למות|להרוג את עצמ|לפגוע בעצמ|לסיים את החיים|אין (?:לי )?(?:טעם|סיבה) לחיות/.test(text)) return 'crisis';
  if (/מרביצ|מרביץ|הרביצ|הרביץ|מכה אותי|היכה|סטר(?:ה)? לי|חנק|מאיימ|מאיים|איים עלי|איימ|אהרוג|להרוג|אונס|אנס|מפחדת? ממנו|מפחדת? ממנה/.test(text)) return 'violence';
  return null;
}
