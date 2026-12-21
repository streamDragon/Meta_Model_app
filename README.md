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

| פיצ'ר | מה מתרגלים | סטטוס |
| --- | --- | --- |
| **קטגוריות** | שלוש משפחות ההפרה (מחיקה, עיוות, הכללה) עם 11 תתי-דפוסים | production |
| **תרגול (Trainer)** | זיהוי מהיר של סוג ההפרה — MCQ עם משוב, רמזים ו-XP | production |
| **Blueprint Builder** | הפיכת פעולה עמומה לתוכנית: צעד ראשון, תנאים, Plan B | production |
| **מעבדת פריזמות** | סריקת משפט דרך פריזמה בחמש שכבות + המלצת Pivot | beta |
| **מעבדת ערכים ואילוצים** | `אני רוצה ___ אבל ___` — מפת שתי קומות, התנגשויות ואבחון | beta |
| **כלים שמורים** | קישורים לכלים סטטיים טובים שנשמרו מהגרסה הפרודקשנית | production |
| **בית / התקדמות** | Streak, XP, תגים, סשנים ומשימה הבאה | production |

כל תרגולי הליבה עובדים **באופן מקומי ללא AI** מתוך חבילות JSON מובנות (`packs/`) ומודולי תוכן ב-`src/data/` שאפשר להחליף ולהרחיב.  
קיים בנוסף מודול AI אופציונלי ב-`api/hidden-belief.mjs` (דרך `server/hidden-belief-core.mjs` ו-Vercel AI Gateway) עבור **רנטגן אמונות נסתרות** — הוא כבוי כברירת מחדל (fail-closed) ומופעל רק כשמוגדרים משתני הסביבה והבקרות הנדרשות.

## 🧰 כלים שמורים מהגרסה הפרודקשנית

המעבר ל-React לא מוחק את העבודה הטובה שכבר הייתה בפרודקשן. דף **כלים שמורים**
בתוך האפליקציה מפנה לכלים הסטטיים ששוחזרו מהענף הראשי: Classic 2,
Classic Classic, Iceberg Templates, Scenario Trainer, Breen Table Lab,
Prism Lab, Sentence Morpher, Living Triples, Verb Unzip ו-Context Radar.

בבנייה (`npm run build`) הקבצים הסטטיים האלה מועתקים ל-`dist/` לצד האפליקציה
החדשה, כדי שאפשר יהיה לבדוק ולפרוס אותם בלי לערבב את הקוד הישן לתוך מעטפת React.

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
│   ├── registry.ts         # רישום הפיצ'רים — מקור אמת יחיד לניווט ולסטטוסים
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
