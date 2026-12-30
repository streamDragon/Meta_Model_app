# 🧠 Meta Model Gym — מעבדת שפה לאימון קוגניטיבי-לשוני

אפליקציית אימון לתרגול **Meta Model** של NLP (Bandler & Grinder): לזהות מחיקה,
עיוות והכללה, לשאול שאלות מדויקות יותר, ולהפוך כוונות עמומות לתוכניות פעולה.

> כלי אימון ורפלקציה עצמית — לא כלי אבחון קליני ולא תחליף לטיפול.

## אתר אחד, מאגר מרכזי אחד

- **אתר האפליקציה הרשמי:** https://meta-model-app.vercel.app/
- **מקור הקוד היחיד לאפליקציית המטה־מודל:** https://github.com/streamDragon/Meta_Model_app
- **פריסה:** Vercel מחובר ל־GitHub. שינוי בענף `main` גורר בניית Production אוטומטית; ענפי פיתוח משמשים לבדיקות ולא אתרים נפרדים.
- **כניסה פנימית לכל סדנה:** כל המסלולים רשומים ב־`src/registry.ts`, ומוצגים דרך אותה מעטפת `src/App.tsx` באמצעות כתובות Hash. אין לפתוח פרויקטי Vercel נפרדים עבור זריזות לשון, COACH/CRASH, סדנת פיצוצים או אימון המטה־מודל.
- **דוגמאות:** `/#guided-meta-gym`, `/#sleight-workshop`, `/#coach-crash-gym`, `/#framing`, `/#gforce-clinic`.
- **בדיקות:** `npm test` ו־`npm run build` ב־GitHub Actions (`.github/workflows/ci.yml`). לא מפרסמים עותק נוסף ב־GitHub Pages.
- **הבחנה חשובה:** `WISDOM_WEBSITE` הוא אתר תדמית של החברה, לא מאגר שני של אפליקציית המטה־מודל. קישורים שיווקיים יכולים להפנות לכאן, אך הקוד והתרגול נשארים כאן.
- **כל הסוכנים עובדים ב־MAIN בלבד:** תיקיית העבודה היחידה במחשב היא `C:\\Users\\nlpis\\wkspaces\\META_MODEL_SLEIGHT_WORK`. אין ליצור ענפים, worktrees או עותקי פיתוח נוספים. לפני שינוי יש לבדוק `git status -sb` ו־`git pull --ff-only`, ואחרי השינוי להריץ בדיקות, לבצע commit ולסנכרן ל־`origin/main`.


## ✨ מה יש באפליקציה

| מרחב | מסכים (לשוניות) |
| --- | --- |
| **בית** | ארבעה מסלולים: לתקשר טוב יותר, לתרגל, כלים למטפל, להבין את התיאוריה |
| **שיחה** (לשונית) | `my-talk`: משפט אמיתי של הלומד, זיהוי מילים פתוחות וניסוח תגובה. נשמר רק בדפדפן |
| **שיחה** (לשונית) | `ideas`: רעיונות ליומיום מרגע מוכר לניסוי אחד, עם מקור וחוזק הראיות |
| **מנופים** | `levers-lab`: שינוי במילה, בפעולת המטפל או בתמונה הפנימית משנה את תמונת העולם (VAK) |
| **מטה-מודל** | `daily-set`, `guided-meta-gym`, `practice`, `categories` |
| **שיחה** | `conversation`, `bridge` |
| **זריזות לשון** | `sleight-workshop`, `rupture-workshop` |
| **קליניקה** | `framing`, `gforce-clinic`, `gforce-manual-map` |
| **מייקל ברין** | `breen-lab`, `practice-triples-radar` — טבלת עבודה היסטורית; פרדיקטים של זהות הם תוספת חגי סופר |
| **מפות עומק** | `prismlab`, `valueslab`, `hidden-belief-xray`, `identity-lab`, `sentence-map`, `practice-wizard` |
| **ממחשבה לצעד** | `beliefs-reality-lab`, `blueprint`, `michael-hall-daily-gym` |
| **גוף וקשב** | `coach-crash-gym`, `body-cue-lab` |
| **עוד** | `legacy-tools`, `about`, `feedback` |

מוסיפים מסך ב־`src/registry.ts`, ומשבצים אותו במרחב ב־`src/spaces.ts`. המסלולים מוגדרים ב־`src/data/paths.ts`.
כללי מעבדת המנופים הם מודל לימודי שנכתב מראש (`src/features/levers/leverEngine.ts`), לא מדידה ולא ניבוי.

כל תרגולי הליבה עובדים **באופן מקומי ללא AI** מתוך חבילות JSON מובנות (`packs/`) ומודולי תוכן ב-`src/data/` שאפשר להחליף ולהרחיב.  
**משוב:** המסך `feedback` שולח ל-`api/feedback.mjs`, שמעביר את התשובות לטופס Google של בעל הפרויקט. אין סוד בקוד; מזהי השדות נקראים מהטופס הציבורי. תמונת השיתוף: `assets/images/share.jpg`.

קיים בנוסף מודול AI אופציונלי ב-`api/hidden-belief.mjs` (דרך `server/hidden-belief-core.mjs` ו-Vercel AI Gateway) עבור **רנטגן אמונות נסתרות** — הוא כבוי כברירת מחדל (fail-closed) ומופעל רק כשמוגדרים משתני הסביבה והבקרות הנדרשות.

## 🧰 כלים שמורים מהגרסה הפרודקשנית

המעבר ל-React לא מוחק את העבודה הטובה שכבר הייתה בפרודקשן. דף **כלים שמורים**
בתוך האפליקציה מפנה לכלים הסטטיים ששוחזרו מהענף הראשי: Classic 2,
Classic Classic, Iceberg Templates, Scenario Trainer, Breen Table Lab,
Prism Lab, Sentence Morpher, Living Triples, Verb Unzip ו-Context Radar.

בבנייה (`npm run build`) הקבצים הסטטיים האלה מועתקים ל-`dist/` לצד האפליקציה
החדשה, כדי שאפשר יהיה לבדוק ולפרוס אותם בלי לערבב את הקוד הישן לתוך מעטפת React.

לכל הכלים מסגרת אחת: `js/app-frame.js` (סרגל עליון, עזרה, XP משותף עם האפליקציה) ו־`css/app-frame.css` (גופנים וצבעים). כלי חדש צריך רק את הסקריפט ב־`<head>` עם `data-tool`.

## 🛠️ פיתוח

```bash
npm install
npm run dev       # שרת פיתוח (Vite)
npm test          # בדיקות (Vitest)
npm run build     # בנייה ל-dist/ + העתקת הכלים השמורים
npm run preview   # תצוגה מקדימה של הבנייה
```

## 📁 מבנה הפרויקט

```text
Meta_Model_app/
├── index.html              # נקודת כניסה של Vite
├── src/
│   ├── main.tsx            # bootstrap
│   ├── App.tsx             # מעטפת האפליקציה: ניווט, splash, providers
│   ├── registry.ts         # כל המסכים (נטענים לפי דרישה)
│   ├── spaces.ts           # קיבוץ המסכים למרחבים ולניווט
│   ├── types.ts            # טיפוסי חבילות התוכן
│   ├── features/           # עמוד לכל פיצ'ר (home, categories, trainer, ...)
│   ├── lib/                # לוגיקה טהורה: trainer, pivot, blueprint, valuesLab
│   ├── store/              # progress (XP/streak/badges), hint toast, bridges
│   ├── styles/             # מערכת עיצוב מבוססת tokens (RTL-first, Heebo)
│   └── data/content.ts     # מיזוג חבילות התוכן
├── packs/                  # חבילות תוכן JSON מגורסאות (schemaVersion, source)
├── js/, css/, data/, assets/# כלים סטטיים שמורים מהגרסה הפרודקשנית
├── scripts/prepare-dist.mjs # העתקת הכלים השמורים ל-dist/
└── docs/AUDIT.md           # דוח ביקורת מוצר וארכיטקטורה + תוכנית שלבים
```

## 🗺️ מפת דרכים

ראו [docs/AUDIT.md](docs/AUDIT.md) — דוח ביקורת מלא ותוכנית בשישה שלבים:
ארכיטקטורה ✅ → עיצוב דסקטופ ✅ → מובייל ומסכי fallback ✅ → ניקוי מודל תוכן ✅ →
מעבדת ערכים/אילוצים ✅ → QA וליטוש (בתהליך).

## 📚 מקורות תיאורטיים

Bandler & Grinder — *The Structure of Magic*; Robert Dilts — רמות לוגיות;
עקרונות Reframing. חלקים המסומנים `placeholder` ב-registry ממתינים לאימות מקור.

---

פיתוח: streamDragon · [GitHub](https://github.com/streamDragon/Meta_Model_app)
