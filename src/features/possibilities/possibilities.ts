// An authored, fictional teaching map. These are illustrative conditions, not measurements of a person.
export type Gate = 'always' | 'specificity' | 'flexibility' | 'connection' | 'initiative' | 'outside';
export type Access = 'available' | 'effort' | 'conditional';
export type Cost = 'קטן' | 'בינוני' | 'משמעותי';
export interface MapState {
  context: string; specificity: number; flexibility: number; connection: number; initiative: number;
}
export interface Opportunity {
  id: string; title: string; gate: Gate; cost: Cost; gain: string; price: string; condition: string;
  effortAt?:number; availableAt?:number;
}
export interface PossibilityCase { title: string; reality: string; options: readonly Opportunity[] }
type Path = readonly [title:string, gain:string, price:string, condition:string];
const option = (id:string, gate:Gate, cost:Cost, p:Path):Opportunity =>
  ({id,gate,cost,title:p[0],gain:p[1],price:p[2],condition:p[3]});
// Two familiar escape routes stay visible, even when other paths become accessible.
const make = (title:string,reality:string,withdraw:Path,blame:Path,clarify:Path,step:Path,support:Path,big:Path):PossibilityCase => ({
  title,reality,options:[
    option('withdraw','always','בינוני',withdraw),
    option('blame','always','משמעותי',blame),
    option('clarify','specificity','קטן',clarify),
    option('step','initiative','בינוני',step),
    option('support','connection','בינוני',support),
    option('big','outside','משמעותי',big),
  ]
});
export const POSSIBILITY_CASES:Record<string,PossibilityCase> = {
  pupil: make('תלמיד ומבחן','יש סעיף במתמטיקה שהוא מתקשה להתחיל. המבחן העתידי עדיין לא התקיים.',
    ['לוותר על הסעיף','הקלה מיידית מהלחץ','פחות תרגול וייתכן קושי במבחן','אפשר לדחות, אבל כדאי להחליט עד מתי'],
    ['להאשים את השאלה או המורה','פורקן זמני','עלול להקשות על קבלת עזרה','אפשר לתת מקום לתסכול בלי לקבוע שהמורה אשם'],
    ['לברר איפה בדיוק נתקעתי','מקטין את הבעיה לחלק אחד','כמה דקות של בדיקה','לזהות את סעיף ב׳ ואת הצעד החסר'],
    ['לפתור דוגמה דומה ואז לחזור','ניסיון ממשי ובדיקת ההבנה','רבע שעה ומאמץ','להפריד בין קושי עכשיו לבין ניבוי כישלון'],
    ['לבקש רמז מהמורה','עזרה ממוקדת','חשיפה לכך שלא הבנתי','מורה או חבר זמין'],
    ['לקבל זמן נוסף או תגבור','עשוי להוסיף משאבים','זמן, תיאום ואולי תשלום','תלוי במורה, במסגרת ובמשאבים']),
  raise: make('נטע והעלאה','בקשה של עובד אחר נדחתה; החלטת המנהלת לגבי נטע עדיין אינה ידועה.',
    ['לוותר מראש','נמנעת משיחה לא נעימה','השכר והתנאים נשארים כפי שהם','אפשר לבחור לא לבקש כרגע'],
    ['לכעוס ולהאשים את המנהלת','תחושת פורקן','מתח ביחסים בלי מידע חדש','הכעס מובן; ההאשמה עדיין השערה'],
    ['לברר את קריטריוני ההעלאה','מידע על הדרישות והעיתוי','שאלה קצרה ואומץ','להבין מה כבר ידוע ומה רק ניחוש'],
    ['להכין בקשה עם הישגים וחלופה','יוזמה במקום לחכות','הכנה וזמן; סיכון לסירוב','להגדיר האם מבקשים שכר או יום מהבית'],
    ['להתייעץ עם קולגה אמינה','פרספקטיבה ותכנון','חשיפה ושמירה על דיסקרטיות','קולגה שמוכנה לשוחח'],
    ['לקבל העלאה או תפקיד חדש','שינוי ממשי בתנאים','משא ומתן ואפשרות לדחייה','אישור מנהלת, תקציב ותנאי עבודה']),
  grandpa: make('סבא והקשר למשפחה','הבן פחות מתקשר בנושא תיקונים. אין בכך מידע מלא על היחסים האחרים במשפחה.',
    ['להמתין שיזדקקו לי','לא מסתכן בדחייה כרגע','הקשר עלול להיחלש והבדידות להישאר','אפשר להמתין, אך לבחור מתי לבדוק מחדש'],
    ['להתמרמר על כפיות טובה','פורקן ותחושת צדק','עלול להרחיק את בני המשפחה','להבחין בין אכזבה לבין מה שבאמת ידוע'],
    ['לשאול את הבן למה השתנתה השגרה','להבין האם מדובר בתיקונים, זמן או צורך אחר','שיחה רגישה','למקד את השאלה בבן ולא בכולם'],
    ['להתקשר ולהציע מפגש או תיקון','יוזמה וקשר אפשרי','מאמץ, זמן ואפשרות שיגיד לא','לראות שקשר לא תלוי רק בהזדקקות לתיקון'],
    ['להזמין את הנכדה לפעילות משותפת','דרך נוספת להיות בקשר','תיאום והתחשבות בלו״ז','לברר מה מתאים לשניהם'],
    ['לקבוע ביקור משפחתי קבוע','אפשרות לשגרה חדשה','תיאום, התחייבות וזמן','נדרשת הסכמה של בני המשפחה']),
  work: make('דני בעבודה','תגובה להודעות תלויה במנהל ובנסיבות. חוסר תשובה אינו הוכחה שאיש אינו מעריך אותו.',
    ['לוותר על הפנייה','פחות מתח רגעי','העניין נשאר לא ברור','אפשר לבחור לחכות ולבדוק שוב'],
    ['להאשים את כל הצוות','פורקן','עלול לפגוע בשיתוף פעולה','לבדוק מי באמת היה מעורב'],
    ['לבדוק את שתי ההודעות','להבין מה חסר','זמן קצר','לזהות למי ומתי נשלחו'],
    ['לקבוע שיחה קצרה עם המנהל','בירור ישיר','חשיפה וסיכוי לתשובה לא נעימה','להגדיר שאלה ובקשה ספציפית'],
    ['להתייעץ עם רונית','מידע ותמיכה','חשיפה אישית מוגבלת','לבחור קולגה אמינה ומוכנה'],
    ['לשנות אחריות או מקום עבודה','חלופה ממשית','זמן, כסף וסיכון','אפשרויות תעסוקה והסכמות אמיתיות']),
  couple: make('רון ובת זוגו','היא הסתכלה בטלפון בזמן שדיבר. כוונתה ומצב היחסים טרם ידועים בוודאות.',
    ['להתרחק בשתיקה','פחות חשיפה לפגיעה ברגע זה','מרחק וחוסר בירור','אפשר לקחת הפסקה ולהחליט מתי לדבר'],
    ['להאשים אותה שלא אכפת לה','פורקן לכאב','הסלמה ופגיעה באמון','הכאב אמיתי; הכוונה שלה עדיין לא ידועה'],
    ['לשאול מה קרה אתמול','מידע על רגע מסוים','שיחה קצרה אך רגישה','להפריד התנהגות מפירוש'],
    ['לספר מה הרגשתי ולבקש זמן בלי טלפון','ניסיון לתאם צורך','פגיעות וסיכוי לסירוב','לנסח צורך בלי לקבוע כוונה'],
    ['לבקש שיחה בזמן רגוע','יותר קשב לשני הצדדים','תיאום ונכונות הדדית','שניהם פנויים ומסכימים'],
    ['לשנות הסכמות ארוכות טווח','שינוי ביחסים','זמן, מאמץ ולעיתים עזרה חיצונית','נדרשת הסכמה של שניהם']),
  study: make('נועם והמבחן','מבחן אחד ביום חמישי. הצלחה אינה מובטחת וכישלון אינו זהות.',
    ['להפסיק להתכונן','הפחתת לחץ מיידית','פחות מוכנות','אפשר לנוח ולהחליט על חזרה'],
    ['להאשים את עצמי או את המבחן','פורקן','פחות אנרגיה לתרגול','להבחין בין תוצאה לבין זהות'],
    ['לברר מה החומר ומה חסר','בעיה מוגדרת','כמה דקות','רשימת החומר זמינה'],
    ['לתרגל תרגיל אחד','למידה ובדיקת הידע','זמן ומאמץ','לבחור תרגיל מתאים'],
    ['לבקש הסבר מחבר או מורה','משוב ממוקד','חשיפה ותיאום','אדם זמין'],
    ['לקבוע תגבור או לשנות תכנית','משאבים נוספים','זמן ואולי כסף','מסגרת ומשאבים מאפשרים']),
  parent: make('אבי והילד','הילד לא אסף את המשחקים הבוקר. הדבר אינו קובע את טיב ההורות כולה.',
    ['להתעלם מהמשחקים','פחות עימות עכשיו','הבלגן והדפוס נשארים','אפשר לבחור מתי לדבר מחדש'],
    ['להאשים או לצעוק','פורקן רגעי','פגיעה אפשרית באמון','להכיר בכעס בלי להסיק שהילד תמיד מזלזל'],
    ['לבדוק מה בדיוק ביקשתי ומתי','הבנת רגע אחד','זמן קצר','להיזכר במה שנאמר ונעשה'],
    ['להציע איסוף משותף לפני משחק','שיתוף פעולה אפשרי','סבלנות ומאמץ','בקשה ברורה ומתאימה לגיל'],
    ['לתאם עם הורה נוסף','עקביות ותמיכה','שיחה ותיאום','יש נכונות לשתף פעולה'],
    ['לבנות שגרת בית חדשה','סדר צפוי יותר','זמן, התמדה והסתגלות','פתרון מתאים למשפחה ולילד']),
  friends: make('יואב והחברים','ראיתי תמונה של מפגש בלעדיי. איני יודע למה לא הוזמנתי.',
    ['להפסיק לפנות אליהם','נמנע מדחייה נוספת כרגע','ייתכן שהקשר יתרחק','אפשר לקחת זמן בלי לקבוע שהוא הסתיים'],
    ['להאשים את כל החברים','פורקן','מתח וקושי לחדש קשר','לא להפוך ניחוש לעובדה'],
    ['לבדוק מה ידוע מהתמונה','הבחנה בין מידע לניחוש','רגע של מחשבה','התמונה אינה מוכיחה כוונה'],
    ['לכתוב לגיא ולברר','מגע ישיר ומידע','חשיפה וסיכון לתגובה לא נעימה','ניסוח קצר ולא מאשים'],
    ['להציע מפגש אחר לחבר','הזדמנות לקשר','תיאום ואפשרות סירוב','אדם שמעוניין ופנוי'],
    ['להרחיב מעגל חברתי','קשרים נוספים לאורך זמן','זמן, מאמץ ואי ודאות','מסגרות מתאימות ואנשים פנויים']),
  help: make('סמי והדוח','הדוח תקוע בסעיף מסוים. תגובת רותי לבקשת עזרה עדיין אינה ידועה.',
    ['להמשיך לבד בלי לבקש','אין חשיפה לעזרה','עייפות ועיכוב אפשריים','אפשר לבחור להמשיך עם מגבלת זמן'],
    ['להאשים את עצמי או אחרים','פורקן','הסעיף נשאר תקוע','לזהות קושי בלי תווית אישית'],
    ['לזהות מה חסר בסעיף השלישי','שאלה מוגדרת','זמן קצר','לפתוח את הדוח ולבדוק'],
    ['לשאול את רותי שאלה ממוקדת','התקדמות אפשרית','חשיפה וקבלת משוב','להפריד בין בקשה אחת לבין חולשה'],
    ['לתאם זמן עבודה משותף','תמיכה ולמידה','תיאום וזמן של האחר','רותי או עמית פנוי ומסכים'],
    ['לחלק מחדש את המשימה','הקלה אפשרית בעומס','תיאום ואחריות משותפת','הסכמת הצוות והמנהל']),
};
export const ACCESS_LABEL:Record<Access,string> = {available:'נראית נגישה עכשיו',effort:'דורשת מאמץ או בירור',conditional:'תלויה בתנאי שטרם נבדק'};
export function accessFor(o:Opportunity,s:MapState):Access {
  if(o.gate==='outside') return 'conditional';
  if(o.gate==='always') return 'available';
  const value=o.gate==='initiative' ? Math.min(s.initiative,Math.max(.55,s.flexibility)+.15) : s[o.gate];
  return value>=(o.availableAt??.72) ? 'available' : value>=(o.effortAt??.28) ? 'effort' : 'conditional';
}
// Conditions differ by case. A solo practice task is unlike a sensitive conversation or a salary negotiation.
const CASE_CONDITIONS:Record<string,Record<string,Partial<Opportunity>>> = {
 pupil:{clarify:{availableAt:.4},step:{gate:'specificity',availableAt:.8},support:{gate:'connection',availableAt:.63}},
 raise:{clarify:{gate:'flexibility',availableAt:.7},step:{availableAt:.85,cost:'משמעותי'},support:{availableAt:.55}},
 grandpa:{clarify:{gate:'connection',availableAt:.65},step:{gate:'initiative',availableAt:.68},support:{gate:'connection',availableAt:.54}},
 work:{clarify:{availableAt:.5},step:{availableAt:.8},support:{availableAt:.55}},
 couple:{clarify:{gate:'connection',availableAt:.62,cost:'בינוני'},step:{availableAt:.8},support:{gate:'connection',availableAt:.72}},
 study:{clarify:{availableAt:.4},step:{gate:'specificity',availableAt:.72},support:{availableAt:.55}},
 parent:{clarify:{availableAt:.5},step:{availableAt:.68},support:{availableAt:.72}},
 friends:{clarify:{gate:'flexibility',availableAt:.6},step:{availableAt:.76},support:{availableAt:.68}},
 help:{clarify:{availableAt:.5},step:{gate:'flexibility',availableAt:.68},support:{availableAt:.72}},
};
export const GATE_REASON:Record<Gate,string> = {
 always:'התגובה בשליטתי יחסית, אבל גם לה יש תוצאה ומחיר.',
 specificity:'ככל שיודעים על איזה אירוע או פעולה מדברים, קל יותר לבחור צעד מתאים.',
 flexibility:'הנגישות משתנה כשנבדקת המסקנה המאיימת ונפתחת אפשרות לפירוש נוסף.',
 connection:'קשר, נכונות הצד השני וזמינותו משפיעים על האפשרות — צריך לבדוק אותם.',
 initiative:'נדרשים גם מידע ממוקד, גם נכונות להתנסות וגם מרחב לחשוב על חלופות.',
 outside:'התוצאה תלויה בתנאים חיצוניים ובהחלטות של אחרים; שינוי מחשבה לבדו אינו מספיק.',
};
export function mapFor(id:string,s:MapState) {
  const scenario=POSSIBILITY_CASES[id];
  return {scenario,paths:scenario.options.map(o=>{
    const adjusted={...o,...CASE_CONDITIONS[id]?.[o.id]};
    return {...adjusted,access:accessFor(adjusted,s)};
  })};
}
// Only the fictional reply to a correct question can reveal a new fact; a wrong answer does not advance.
export function guidedMapState(revealed:number,context:string):MapState {
  return {context,specificity:Math.min(1,.12+Math.min(3,revealed)*.3),flexibility:revealed>=5?.95:revealed>=3?.42:.12,
    connection:revealed>=4?.88:revealed>=1?.48:.18,initiative:revealed>=6?.95:revealed>=5?.56:revealed>=2?.32:.08};
}
export function leverMapState(mode:'word'|'action'|'inner',context:string,world:{fog:number;loom:number;contact:number;paths:number;weight:number},details:readonly number[],detached=false):MapState {
  if(detached) return {context,specificity:.38,flexibility:.3,connection:.12,initiative:.08};
  const mean=details.reduce((n,v)=>n+v,0)/Math.max(1,details.length);
  if(mode==='word') return {context,specificity:mean,flexibility:1-world.loom,connection:.24+.6*mean,initiative:Math.min(1,mean*.7+(1-world.weight)*.3)};
  return {context,specificity:1-world.fog,flexibility:1-world.loom,connection:world.contact,
    initiative:Math.min(1,world.paths*.7+(1-world.weight)*.3)};
}
