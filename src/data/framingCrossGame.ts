export type Direction = 'west' | 'north' | 'east' | 'south';
export type Topic = 'problem' | 'goal' | 'resource';
export type Option = { id:string; text:string; good:boolean; reply?:string; finding?:string; feeling?:string; certainty?:number };
export type Mission = { direction:Direction; label:string; coach:string; options:Option[] };
export const directions:Record<Direction,{title:string;short:string;arrow:string}> = {
 west:{title:'תקדימים וציפיות',short:'מה קדם לכך?',arrow:'←'},
 north:{title:'מפת העולם',short:'איזו משמעות?',arrow:'↑'},
 east:{title:'השלכות ורווחים',short:'לאן זה מוביל?',arrow:'→'},
 south:{title:'דוגמאות ופרטים',short:'מה קרה בפועל?',arrow:'↓'}
};
export const topics:Record<Topic,{label:string;statement:string}> = {
 problem:{label:'בעיה',statement:'היא לא ענתה להודעה שלי. זה אומר שלא אכפת לה ממני, אז הפסקתי ליזום.'},
 goal:{label:'מטרה',statement:'אני רוצה קשר שיש בו הדדיות, ולא להיות תמיד היחיד שיוזם.'},
 resource:{label:'משאב',statement:'כשאני מרגיש בטוח, אני יודע להגיד בצורה ישירה מה חשוב לי בקשר.'}
};
/* Author-written simulated client: neither factual diagnosis nor AI-generated response. */
export const missions:Mission[]=[
 {direction:'east',label:'השלכות',coach:'נבדוק את הענף המזרחי: אילו השלכות יש לדפוס הזה?',options:[
  {id:'e1',text:'אם תמשיך להפסיק ליזום, מה לדעתך יקרה לקשר?',good:true,reply:'אני חושש שנדבר פחות ופחות, ובסוף הקשר פשוט ייעלם.',finding:'חושש שהקשר ייעלם אם לא ייזום',feeling:'פחד ועצב',certainty:7},
  {id:'e2',text:'מה יכול להיות המחיר של ההתרחקות בעוד חודש?',good:true,reply:'אהיה בודד יותר, ואולי כבר יהיה קשה לחזור לדבר.',finding:'צופה בדידות והתרחקות',feeling:'בדידות ודאגה',certainty:8},
  {id:'e3',text:'מה בדיוק כתבת לה?',good:false},
  {id:'e4',text:'למה אתה חושב שהיא חייבת לענות?',good:false}
 ]},
 {direction:'west',label:'תקדימים',coach:'עכשיו נבחן מה קדם למסקנה: ניסיון קודם וציפיות.',options:[
  {id:'w1',text:'איזה מקרה בעבר מזכיר לך את השתיקה הזאת?',good:true,reply:'בעבר כתבתי לה והיא חזרה אליי רק אחרי יומיים. זה הזכיר לי קשר קודם שבו רק אני יזמתי.',finding:'ניסיון קודם של מענה מאוחר ויוזמה חד־צדדית',feeling:'פגיעה ועייפות',certainty:9},
  {id:'w2',text:'איזו תגובה ציפית לקבל כשההודעה נשלחה?',good:true,reply:'ציפיתי להודעה קצרה באותו יום. בעיניי זה משהו בסיסי בקשר.',finding:'ציפה למענה באותו יום',feeling:'אכזבה',certainty:9},
  {id:'w3',text:'מה תהיה ההשלכה אם תמשיך כך?',good:false},
  {id:'w4',text:'איך הרגשת בגוף כשפתחת את הטלפון?',good:false}
 ]},
 {direction:'north',label:'מפת העולם',coach:'נעלה לצפון: מה חשוב לאדם ומה נותן למסקנה שלו משמעות?',options:[
  {id:'n1',text:'מה הופך מענה להודעה לסימן כל כך חשוב בעיניך?',good:true,reply:'בשבילי קשר טוב פירושו הדדיות. כשמישהו לא עונה, זה מרגיש כאילו אני לא משמעותי.',finding:'מפרש מענה כסימן לחשיבות והדדיות',feeling:'פגיעות ועצב',certainty:10},
  {id:'n2',text:'מה אתה מנסה לשמור עליו כשאתה מפסיק ליזום?',good:true,reply:'אני מנסה לשמור על הכבוד שלי ולא לחוות דחייה נוספת, למרות שאני רוצה קרבה.',finding:'ההימנעות נועדה להגן מדחייה',feeling:'הקלה מהולה בגעגוע',certainty:9},
  {id:'n3',text:'מתי בדיוק התקבלה ההודעה האחרונה שלה?',good:false},
  {id:'n4',text:'איך היחסים ייראו בעוד שנה?',good:false}
 ]},
 {direction:'south',label:'דוגמאות ועובדות',coach:'נרד לדרום: נקבל תיאור ספציפי, כמו צילום וידאו, בלי לפרש.',options:[
  {id:'s1',text:'מה בדיוק כתבת, ומתי, ומה הייתה התגובה?',good:true,reply:'אתמול בערב כתבתי: "רוצה להיפגש השבוע?" מאז אין תגובה. לא שלחתי עוד.',finding:'נשלחה אתמול הודעה אחת ללא מענה',feeling:'כיווץ בבטן ודריכות',certainty:10},
  {id:'s2',text:'תוכל לתת דוגמה קונקרטית אחרת למפגש שלכם?',good:true,reply:'לפני שבועיים נפגשנו, צחקנו ודיברנו הרבה. הרגשתי שהיא שמחה לראות אותי.',finding:'במפגש קודם הייתה קרבה ושיחה נעימה',feeling:'שמחה ובלבול',certainty:9},
  {id:'s3',text:'מה לדעתך צריך להיות בקשר טוב?',good:false},
  {id:'s4',text:'מה אתה מפחד שיקרה בעתיד?',good:false}
 ]}
];
export const challenges:Option[]=[
 {id:'c1',good:true,text:'מה בדיוק באי־המענה מוכיח שלא אכפת לה?',reply:'אני לא באמת יודע מה הסיבה. חיברתי בין השתיקה לבין חוסר אכפתיות.',finding:'מבחין בין העובדה לפרשנות'},
 {id:'c2',good:true,text:'היו מקרים שבהם לא ענו מיד ובכל זאת היה אכפת?',reply:'כן, אפילו אני לפעמים עונה מאוחר לאנשים חשובים. לא חשבתי על זה ככה.',finding:'מזהה יוצאים מן הכלל'},
 {id:'c3',good:false,text:'אתה לא חושב שאתה מגזים לגמרי?'},
 {id:'c4',good:false,text:'באיזו שעה בדיוק שלחת את ההודעה?'}
];
const goalMissions:Mission[]=[
 {direction:'east',label:'השלכות',coach:'נבדוק את המזרח: לאן זה מוביל?',options:[
  {id:'ge1',text:'אם תהיה הדדיות, מה ישתנה אצלך ביום־יום?',good:true,reply:'אפסיק לספור מי כתב למי. אוכל פשוט ליהנות.',finding:'הדדיות תשחרר אותו מלספור',feeling:'הקלה ותקווה',certainty:8},
  {id:'ge2',text:'ועל מה אולי תצטרך לוותר בשביל זה?',good:true,reply:'על זה שאני קובע מתי ואיפה. אם היא יוזמת, זה יהיה גם בדרך שלה.',finding:'יצטרך לוותר על קצת שליטה',feeling:'היסוס',certainty:6},
  {id:'ge3',text:'מה קרה בפעם האחרונה שנפגשתם?',good:false},
  {id:'ge4',text:'ממי למדת מה זו הדדיות?',good:false},
 ]},
 {direction:'west',label:'תקדימים',coach:'נבדוק את המערב: מה קדם לזה?',options:[
  {id:'gw1',text:'איפה כבר היה לך קשר כזה?',good:true,reply:'עם אח שלי. לפעמים הוא מתקשר, לפעמים אני, ואף אחד לא סופר.',finding:'מכיר הדדיות מהקשר עם אחיו',feeling:'חום',certainty:9},
  {id:'gw2',text:'מתי התחלת לשים לב מי יוזם?',good:true,reply:'בתיכון. היה לי חבר שרק אני התקשרתי אליו. יום אחד הפסקתי, וזה נגמר.',finding:'קשר קודם נגמר כשהפסיק ליזום',feeling:'עצב',certainty:9},
  {id:'gw3',text:'מה יקרה אם זה לא ישתנה?',good:false},
  {id:'gw4',text:'למה הדדיות חשובה לך?',good:false},
 ]},
 {direction:'north',label:'מפת העולם',coach:'נעלה לצפון: איזו משמעות יש לזה בשבילו?',options:[
  {id:'gn1',text:'מה הדדיות נותנת לך, שחשוב לך כל כך?',good:true,reply:'לדעת שבחרו בי. לא שסתם הסכימו.',finding:'הדדיות פירושה שבחרו בו',feeling:'געגוע',certainty:10},
  {id:'gn2',text:'איך היית מגדיר הדדיות במילים שלך?',good:true,reply:'לא חצי־חצי. שגם היא חושבת עליי כשאני לא לידה.',finding:'הדדיות היא שחושבים עליו, לא חלוקה שווה',feeling:'רוך',certainty:8},
  {id:'gn3',text:'כמה פעמים היא כתבה החודש?',good:false},
  {id:'gn4',text:'איך זה ייראה בעוד שנה?',good:false},
 ]},
 {direction:'south',label:'דוגמאות ועובדות',coach:'נרד לדרום: מה רואים ושומעים בפועל?',options:[
  {id:'gs1',text:'מה היא תעשה, שתוכל לראות, ביום שיש בו הדדיות?',good:true,reply:'תשלח הודעה ראשונה. אפילו ״מה נשמע״. פעם בשבוע זה כבר הרבה.',finding:'סימן אחד: הודעה ראשונה ממנה פעם בשבוע',feeling:'בהירות',certainty:8},
  {id:'gs2',text:'מתי לאחרונה היה לכם רגע כזה?',good:true,reply:'לפני חודש היא הזמינה אותי להופעה. כמעט שכחתי מזה.',finding:'לפני חודש היא הזמינה אותו להופעה',feeling:'הפתעה',certainty:10},
  {id:'gs3',text:'מה זה אומר עליך שאתה צריך הדדיות?',good:false},
  {id:'gs4',text:'מה יקרה אם היא לא תרצה בזה?',good:false},
 ]},
];
const resourceMissions:Mission[]=[
 {direction:'east',label:'השלכות',coach:'נבדוק את המזרח: לאן זה מוביל?',options:[
  {id:'re1',text:'כשאתה אומר דברים ישירות, מה זה פותח?',good:true,reply:'שיחות קצרות יותר. אנשים יודעים איפה הם עומדים איתי.',finding:'ישירות מקצרת שיחות ומרגיעה',feeling:'ביטחון',certainty:8},
  {id:'re2',text:'איפה היית רוצה להשתמש בזה השבוע?',good:true,reply:'מולה. במקום לחכות להודעה.',finding:'רוצה להשתמש בישירות מולה',feeling:'התרגשות ומתח',certainty:6},
  {id:'re3',text:'ממי למדת לדבר ככה?',good:false},
  {id:'re4',text:'מה בדיוק אמרת בפעם האחרונה?',good:false},
 ]},
 {direction:'west',label:'תקדימים',coach:'נבדוק את המערב: מה קדם לזה?',options:[
  {id:'rw1',text:'מה קורה לפני שאתה מרגיש בטוח?',good:true,reply:'אני יודע מה אני רוצה להגיד. אם הכנתי משפט אחד בראש, אני רגוע.',finding:'משפט מוכן מראש מביא ביטחון',feeling:'רוגע',certainty:9},
  {id:'rw2',text:'ממי למדת להגיד דברים ככה?',good:true,reply:'מסבתא שלי. היא אמרה הכול, ותמיד עם חיוך.',finding:'למד ישירות מסבתא שלו',feeling:'חום וגאווה',certainty:10},
  {id:'rw3',text:'לאן זה יוביל אותך בעוד שנה?',good:false},
  {id:'rw4',text:'איך אתה מגדיר ישירות?',good:false},
 ]},
 {direction:'north',label:'מפת העולם',coach:'נעלה לצפון: איזו משמעות יש לזה בשבילו?',options:[
  {id:'rn1',text:'מה זה אומר עליך, שאתה יודע לעשות את זה?',good:true,reply:'שאני יכול להיות עדין וברור יחד. לא חשבתי על זה ככה.',finding:'רואה בעצמו אדם עדין וברור',feeling:'גאווה',certainty:7},
  {id:'rn2',text:'על מה אתה שומר כשאתה מדבר ישר?',good:true,reply:'על כבוד. שלי ושל מי שמולי.',finding:'ישירות שומרת בעיניו על כבוד הדדי',feeling:'יציבות',certainty:9},
  {id:'rn3',text:'איפה ישבת כשאמרת את זה?',good:false},
  {id:'rn4',text:'מה תרוויח מזה מחר?',good:false},
 ]},
 {direction:'south',label:'דוגמאות ועובדות',coach:'נרד לדרום: מה רואים ושומעים בפועל?',options:[
  {id:'rs1',text:'תן דוגמה אחת שבה זה עבד. מה אמרת?',good:true,reply:'אמרתי לבוס: ״אני צריך לדעת עד יום שלישי״. הוא ענה באותו יום.',finding:'בקשה ברורה לבוס קיבלה תשובה באותו יום',feeling:'סיפוק',certainty:10},
  {id:'rs2',text:'איך רואים עליך מבחוץ שאתה בטוח?',good:true,reply:'הכתפיים יורדות, ואני מדבר לאט.',finding:'סימני ביטחון: כתפיים רפויות ודיבור איטי',feeling:'רוגע',certainty:9},
  {id:'rs3',text:'למה זה חשוב לך?',good:false},
  {id:'rs4',text:'מתי בילדות זה התחיל?',good:false},
 ]},
];
const goalChallenges:Option[]=[
 {id:'gc1',good:true,text:'מה מתוך זה תלוי בך, ומה תלוי בה?',reply:'אני יכול להגיד לה שזה חשוב לי. ליזום במקומה אני לא יכול.',finding:'מבחין בין בקשה שבידיו לבין בחירה שלה'},
 {id:'gc2',good:true,text:'היא יודעת שזה מה שאתה מחפש?',reply:'לא. חיכיתי שהיא תבין לבד.',finding:'מגלה שהמטרה מעולם לא נאמרה בקול'},
 {id:'gc3',good:false,text:'אולי אתה פשוט דורש יותר מדי?'},
 {id:'gc4',good:false,text:'כמה זמן אתם מכירים?'}
];
const resourceChallenges:Option[]=[
 {id:'rc1',good:true,text:'מה ממה שכבר עובד לך אפשר לקחת לשיחה איתה?',reply:'להכין משפט אחד. ״חשוב לי שגם את תציעי לפעמים״.',finding:'מעביר יכולת קיימת למקום שבו היא חסרה'},
 {id:'rc2',good:true,text:'צריך להרגיש בטוח לפני שאומרים, או שזה יכול לבוא גם תוך כדי?',reply:'האמת? לפעמים הביטחון הגיע רק אחרי המשפט הראשון.',finding:'מגלה שהביטחון יכול לבוא אחרי המעשה'},
 {id:'rc3',good:false,text:'אז למה לא עשית את זה עד עכשיו?'},
 {id:'rc4',good:false,text:'כמה זמן אתה כבר עובד שם?'}
];
/** Each topic is its own conversation with the same fictional person. */
export const PRACTICE:Record<Topic,{missions:Mission[];challenges:Option[];summary:string;caution:string}>={
 problem:{missions,challenges,summary:'האדם מבקש קרבה והדדיות, ובמקביל מנסה להגן על עצמו מתחושת דחייה.',caution:'זוהי המפה של הדובר כפי שנחשפה בתרגול. אין כאן קביעה מה באמת חושבת החברה.'},
 goal:{missions:goalMissions,challenges:goalChallenges,summary:'המטרה קיבלה צורה: מאיפה היא באה, מה היא נותנת, ואיך יזהו אותה.',caution:'זו המטרה כפי שהדובר מתאר אותה. מה רוצה החברה, צריך לשאול אותה.'},
 resource:{missions:resourceMissions,challenges:resourceChallenges,summary:'יש לו יכולת שכבר עובדת במקום אחד. עכשיו אפשר לברר איך להביא אותה לקשר הזה.',caution:'יכולת שעבדה במקום אחד לא מבטיחה תוצאה במקום אחר.'}
};
export const feelingPrompts=['מה אתה מרגיש ביחס למה שתיארת?','איזה רגש עולה בך עכשיו ביחס לזה?','איך אתה חווה את הדבר הזה מבפנים?'];
export const certaintyPrompts=['מאחד עד עשר, עד כמה אתה עומד מאחורי זה?','כמה זה נכון מבחינתך, בסולם של 1 עד 10?','עד כמה אתה משוכנע בטענה הזאת כרגע?'];
export const coachPraise=['מצוין. השאלה חושפת עוד מידע במפה.','נכון. זה כיוון טוב, ויש עוד שאלות טובות אפשריות.','יפה. לכל אחת משתי השאלות המתאימות יש ניואנס אחר.'];
export function shuffle<T>(array:readonly T[]):T[]{const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function band(n:number|null){return n===null?'unknown':n>=8?'high':n>=5?'medium':'low';}
