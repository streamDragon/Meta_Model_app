import type { ResponseQuality } from './conversationSkills';
import { byScenario } from './conversationEveryday';

/** Authored possibilities in fictional dialogues, not predictions of real reactions. */
export interface RepairResponse {
  id: string;
  text: string;
  quality: ResponseQuality;
  feedback: string;
  reply: string;
}

export interface RepairMoment {
  prompt: string;
  choices: readonly [RepairResponse, RepairResponse, RepairResponse];
}

const repair = (id: string, text: string, quality: ResponseQuality, feedback: string, reply: string): RepairResponse =>
  ({ id, text, quality, feedback, reply });

/** Every conversation has two turns. Repair can be tried once after a mixed or unhelpful response. */
export const CONVERSATION_REPAIRS: Record<string, readonly [RepairMoment, RepairMoment]> = {
  meeting: [
    {
      prompt: 'איך תחזרו להקשבה?',
      choices: [
        repair('m1-repair-join', 'הלכתי מהר מדי. מה היה חשוב לך שישמעו בישיבה?', 'helpful', 'מכירים בפער וחוזרים לחוויה שלו.', 'רציתי שיתנו לי לסיים את הרעיון.'),
        repair('m1-repair-facts', 'אבל מי כן הקשיב לך?', 'mixed', 'השאלה יכולה להתאים אחר כך. כרגע היא חוזרת לבדוק את ההכללה.', 'אני מנסה להסביר מה הרגשתי.'),
        repair('m1-repair-press', 'אז בפעם הבאה תרים את הקול.', 'unhelpful', 'העצה חוזרת על הפתרון שלא התבקש.', 'זה בדיוק מה שאני לא רוצה לעשות.'),
      ],
    },
    {
      prompt: 'איך תכבדו את הבקשה לפרוק?',
      choices: [
        repair('m2-repair-listen', 'צודק, קפצתי לפתרון. אני יכול פשוט להקשיב.', 'helpful', 'מתייחסים לבקשה המפורשת ולא דוחפים תוכנית.', 'תודה. רציתי רק לספר מה קרה.'),
        repair('m2-repair-question', 'אז מה קרה בישיבה?', 'mixed', 'ייתכן שירצה לפרט, אבל רצוי קודם לוודא שהוא רוצה בכך.', 'אולי אחר כך. כרגע אני קצת מוצף.'),
        repair('m2-repair-plan', 'תקשיב, בכל זאת כדאי להכין שיחה עם המנהל.', 'unhelpful', 'שוב עוקפים את הבקשה להקשבה.', 'אני מרגיש שאתה לא איתי.'),
      ],
    },
  ],
  reply: [
    {
      prompt: 'איך תחזרו מהניחוש לעובדות?',
      choices: [
        repair('r1-repair-fact', 'ניחשתי במקום לשאול. מה היה בהודעה ומתי שלחת?', 'helpful', 'מפרידים עובדות מפירושים בלי לפסול את הרגש.', 'שאלתי אתמול אם ניפגש השבוע.'),
        repair('r1-repair-soothe', 'אולי אין לזה משמעות, אל תדאגי.', 'mixed', 'יש ניסיון להרגיע, אבל עדיין קובעים מסקנה בלי מידע.', 'אבל זה ממש מטריד אותי.'),
        repair('r1-repair-judge', 'את מפרשת את זה בצורה מוגזמת.', 'unhelpful', 'השיפוט מעמיק את הפער במקום להבין אותו.', 'אז גם אתה לא מבין אותי.'),
      ],
    },
    {
      prompt: 'איך תתייחסו למשמעות שהיא מתארת?',
      choices: [
        repair('r2-repair-impact', 'נשמע שזה פוגע בך. תרצי לבדוק יחד מה את עושה כשזה קורה?', 'helpful', 'שיקוף ובירור השפעה מתוך הסכמה.', 'כן. אני נוטה להתרחק ולא ליזום.'),
        repair('r2-repair-alt', 'יכול להיות שהיא עסוקה?', 'mixed', 'זו חלופה אפשרית, אך אינה מתייחסת למשמעות ולהשפעה שלה.', 'יכול להיות, אבל אני עדיין נפגעת.'),
        repair('r2-repair-demand', 'אז את צריכה לשלוח לה מיד עוד הודעה.', 'unhelpful', 'הוראה מחליפה את הבחירה שלה.', 'אני עוד לא יודעת אם אני רוצה.'),
      ],
    },
  ],
  presentation: [
    {
      prompt: 'איך תכירו בקושי ותבררו תנאים?',
      choices: [
        repair('p1-repair-context', 'הניסוח שלי היה חד מדי. מתי המצגת הכי קשה עבורך?', 'helpful', 'מבררים תנאים בלי לדרוש הוכחה שאין קושי.', 'כשיש קבוצה גדולה שאני לא מכיר.'),
        repair('p1-repair-boost', 'אבל אתה מוכשר, אני מאמין בך.', 'mixed', 'עידוד עשוי לתמוך, אך אינו עוזר להבין את התנאים.', 'תודה, ובכל זאת אני לחוץ.'),
        repair('p1-repair-force', 'פשוט תעלה מול כולם ותנסה.', 'unhelpful', 'דוחפים לפעולה ללא הסכמה ובירור.', 'זה רק מלחיץ אותי יותר.'),
      ],
    },
    {
      prompt: 'איך תשתמשו ביוצא הדופן בלי לבטל את הקושי?',
      choices: [
        repair('p2-repair-resource', 'הקטנתי את הקושי שלך. תרצה לבדוק מה עוזר כשמדברים מול שני עמיתים?', 'helpful', 'מכירים בקושי ומרחיבים משאב שכבר תואר.', 'כשאני מכיר את האנשים, אני רגוע יותר.'),
        repair('p2-repair-more', 'תוכל להתאמן מול חמישה אנשים?', 'mixed', 'זה רעיון, אך לפני שמציעים פעולה כדאי לברר התאמה.', 'אולי. צריך לחשוב איך לעשות את זה.'),
        repair('p2-repair-dismiss', 'אם אתה מצליח מול שניים אין לך בעיה.', 'unhelpful', 'שוב מבטלים קושי במקום ללמוד מההבדלים.', 'אבל זה לא אותו דבר.'),
      ],
    },
  ],
  study: [
    {
      prompt: 'איך תחזרו לצעד שבשליטתו?',
      choices: [
        repair('s1-repair-small', 'הצעתי יותר מדי. מתי יש לך חלון קטן לנסות משהו השבוע?', 'helpful', 'הצעד נבחר על ידו, בלי לכפות היקף.', 'אולי בשלישי בערב לעשר דקות.'),
        repair('s1-repair-goal', 'אז אולי תתחיל ללמוד יותר בימים פנויים?', 'mixed', 'ההצעה רכה יותר, אבל עדיין עמומה.', 'איזה ימים וכמה זמן?'),
        repair('s1-repair-guilt', 'בלי משמעת זה לא יקרה.', 'unhelpful', 'תיוג אינו מספק דרך להתחיל.', 'זה רק גורם לי להרגיש רע.'),
      ],
    },
    {
      prompt: 'איך תבהיר את הפעולה בלי להכתיב אותה?',
      choices: [
        repair('s2-repair-concrete', 'דילגתי על השאלה מה בדיוק תעשה בעשר הדקות. מה יתאים לך?', 'helpful', 'מחזירים את הבחירה לפעולה קטנה ומדידה.', 'אני יכול לפתור תרגיל אחד.'),
        repair('s2-repair-more', 'אולי עדיף שתלמד חצי שעה?', 'mixed', 'שוב משנים היקף לפני שמבררים מה יעשה.', 'עוד לא בדקתי אפילו עשר דקות.'),
        repair('s2-repair-shame', 'אם לא תעשה את זה, סימן שאתה לא רציני.', 'unhelpful', 'שיפוט אינו עוזר לתכנן ניסיון.', 'אני כבר לא רוצה לדבר על זה.'),
      ],
    },
  ],
  repair: [
    {
      prompt: 'איך תתקנו את הפער שנוצר?',
      choices: [
        repair('f1-repair-own', 'אני רואה שהשאלה שלי לא התאימה. מה היה חשוב לך שאבין?', 'helpful', 'לוקחים אחריות על התזמון ופותחים מקום לבחירתו.', 'שנפגעתי ושקודם כל תקשיב לי.'),
        repair('f1-repair-intent', 'אבל התכוונתי רק לעזור לך.', 'mixed', 'הסבר הכוונה אינו מכיר דיו בהשפעת השאלה.', 'אני מאמין לך, אבל כך זה הרגיש.'),
        repair('f1-repair-defend', 'זאת שאלה מקצועית, כדאי שתענה.', 'unhelpful', 'ממשיכים להגן על הטכניקה במקום להקשיב לגבול.', 'אז אני רוצה לעצור.'),
      ],
    },
    {
      prompt: 'איך תכבדו את הבקשה לנוכחות?',
      choices: [
        repair('f2-repair-stay', 'אתה צודק. נעצור עם השאלות, אני כאן להקשיב.', 'helpful', 'מכירים בבקשה מפורשת לעצור בירור.', 'תודה. זה הרבה יותר מתאים לי.'),
        repair('f2-repair-when', 'מתי תרצה שנחזור לשאלות?', 'mixed', 'אפשר לברר בהמשך. כרגע הוא ביקש רגע בלי שאלות.', 'תן לי קודם רגע.'),
        repair('f2-repair-last', 'רק עוד שאלה אחת כדי להבין.', 'unhelpful', 'ממשיכים לעקוף בקשה לעצור.', 'אני לא רוצה להמשיך ככה.'),
      ],
    },
  ],
  boundary: [
    {
      prompt: 'איך תכבדו את הגבול במקום להתווכח עליו?',
      choices: [
        repair('b1-repair-choice', 'הצעתי פתרון לפני שהבנתי. מה חשוב לך לשמור בהחלטה הזאת?', 'helpful', 'מחזירים את הבחירה והשליטה לאדם.', 'אני לא רוצה להיכנס לעוד ויכוח.'),
        repair('b1-repair-detail', 'מה בדיוק הוא כתב לך?', 'mixed', 'מידע נוסף יכול לעזור, אך אינו השאלה המרכזית שביקש.', 'אני רוצה קודם לחשוב על הגבול שלי.'),
        repair('b1-repair-push', 'אני עדיין חושב שאתה צריך לחסום אותו מיד.', 'unhelpful', 'כופים פתרון במקום לברר התאמה.', 'ביקשתי לחשוב, לא שתחליט בשבילי.'),
      ],
    },
    {
      prompt: 'איך תרחיבו אפשרויות בתוך הגבול?',
      choices: [
        repair('b2-repair-agency', 'פספסתי את המטרה. נבחן דרכים לשמור על הגבול בלי להיכנס לוויכוח?', 'helpful', 'מציעים חלופות שמתאימות לגבול ושומרים על אוטונומיה.', 'כן, אולי להשתיק את ההודעות.'),
        repair('b2-repair-explain', 'אולי תכתוב לו שוב למה נפגעת?', 'mixed', 'אולי אפשרי, אך עלול לחזור לוויכוח שרצה להימנע ממנו.', 'זה בדיוק מה שאני לא רוצה שוב.'),
        repair('b2-repair-meet', 'לדעתי חייבים להיפגש ולפתור את זה.', 'unhelpful', 'שוב דוחפים למפגש שאינו מבוקש.', 'אני לא רוצה לפגוש אותו.'),
      ],
    },
  ],
  ...byScenario((item) => item.repairs),
};

export function getConversationRepair(scenarioId: string, turnIndex: number): RepairMoment | undefined {
  return CONVERSATION_REPAIRS[scenarioId]?.[turnIndex];
}
