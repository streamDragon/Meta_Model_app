import { SPACES } from '../../spaces';
import './about.css';

export function AboutPage() {
  return (
    <div className="about-page">
      <h2>על Meta Model Gym</h2>
      <p className="about-lead">
        סביבת תרגול בעברית לשיחה: לשמוע מה חסר במשפט, לשאול שאלה שמחזירה את המידע,
        ולראות איך התמונה של האדם משתנה.
      </p>

      <section>
        <h3>איך עובדים כאן</h3>
        <ol className="about-steps">
          <li><strong>מקשיבים למשפט.</strong> מה נאמר, ומה הושמט, הוכלל או הוסק.</li>
          <li><strong>שואלים.</strong> שאלה אחת, בתזמון ובטון שמתאימים לאדם.</li>
          <li><strong>רואים מה זז.</strong> בסימולטורים העולם של הדמות משתנה אחרי כל מהלך שלכם.</li>
          <li><strong>מנסים בשיחה אמיתית.</strong> ואז חוזרים למיומנויות שדורשות חיזוק.</li>
        </ol>
        <p>אפשר להתחיל מאחד מארבעת המסלולים ב<a href="#home">דף הבית</a>, או לבחור מתוך {SPACES.length - 2} מרחבי התרגול בתפריט.</p>
      </section>

      <section>
        <h3>סרטון היכרות</h3>
        <video controls preload="metadata" src="/assets/images/INTRO_720p.mp4">
          הדפדפן שלכם לא תומך בניגון וידאו.
        </video>
      </section>

      <section className="about-limits">
        <h3>מה הכלי הזה לא עושה</h3>
        <p>
          זהו כלי אימון ורפלקציה עצמית. הוא לא כלי אבחון, לא תחליף לטיפול ולא שירות חירום.
          במצוקה חריפה, סכנת פגיעה עצמית, טראומה פעילה, התמכרות פעילה, פסיכוזה, OCD מורכב או
          חרדה מציפה, יש לפנות לאיש מקצוע. ער״ן, 1201, עונה בכל שעה. בסכנה מיידית: מד״א 101 או משטרה 100.
        </p>
        <p>
          הדמויות והתגובות בתרגילים נכתבו מראש. פירושים ומשמעויות הם אפשרויות לבדיקה עם הדובר,
          ולא עובדות עליו. נקודות מציינות תרגול, לא יכולת מקצועית.
        </p>
      </section>

      <section>
        <h3>פרטיות</h3>
        <p>
          ההתקדמות וכרטיסי החזרה נשמרים בדפדפן שלכם בלבד, ואינם עוברים בין מכשירים.
          רק מה שתכתבו במסך <a href="#feedback">משוב ושיתוף</a> נשלח אלינו.
        </p>
      </section>

      <section>
        <h3>על מה זה מבוסס</h3>
        <p>
          התרגול משלב בירור במטה־מודל מתוך NLP, הקשבה ושיקוף, הגדרת מטרה והסכמה, ותרגול CBT חינוכי:
          מחשבה כמפה, בדיקת ראיות, ניסוי מציאות ופעולה קטנה. השילוב הזה עדיין לא נבדק ליעילות טיפולית.
        </p>
        <p>
          סקירה שיטתית של NLP מצאה ראיות מוגבלות להשפעה על תוצאות בריאות. מחקר על שליפה וחזרות
          מרווחות תומך בעקרונות הלמידה, אך אינו מוכיח שהאפליקציה מטפלת בקושי נפשי.
        </p>
        <ul>
          <li><a href="https://qic-wd.org/node/682" target="_blank" rel="noreferrer noopener">Taylor ואחרים, 2005 (סיכום): מה עוזר לאימון להגיע לחיים</a></li>
          <li><a href="#ideas">רעיונות ליומיום</a>: לכל רעיון מצורפים מקור, מגבלות וחוזק הראיות</li>
          <li><a href="https://bjgp.org/content/62/604/e757" target="_blank" rel="noreferrer noopener">Sturt ואחרים, 2012: סקירת NLP</a></li>
          <li><a href="https://www.nature.com/articles/s44159-022-00089-1" target="_blank" rel="noreferrer noopener">Carpenter ואחרים, 2022: שליפה וחזרות מרווחות</a></li>
          <li><a href="https://library.samhsa.gov/sites/default/files/PEP20-02-02-014.pdf" target="_blank" rel="noreferrer noopener">SAMHSA: הקשבה, שיקוף ושאלות פתוחות בראיון מוטיבציוני</a></li>
        </ul>
        <details>
          <summary>על התרגול של Double Bind</summary>
          <p>
            המעבדה מאמנת זיהוי מסרים סותרים, מחסום למטא־תקשורת ואפשרויות לצאת ממלכוד. היא אינה קובעת אבחנה,
            ולא כל דילמה היא Double Bind. במצבי כפייה או פגיעה אין לכפות סינתזה בין הצדדים. הטקסט נשמר בדפדפן
            בלבד, לא נשלח למודל שפה, ואפשר למחוק אותו מתוך הכלי. תחושה גופנית אינה ראיה לנכונות אמונה.
          </p>
        </details>
      </section>

      <p className="about-foot">
        פיתוח: streamDragon, 2026. <a href="https://github.com/streamDragon/Meta_Model_app" target="_blank" rel="noreferrer noopener">קוד המקור</a>
      </p>
    </div>
  );
}
