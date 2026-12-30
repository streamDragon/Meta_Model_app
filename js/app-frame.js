// One frame for every standalone tool: the app's top bar, one help dialog, and
// shared XP. Load it in <head> with data-tool="<key>".
(() => {
  'use strict';
  const script = document.currentScript;
  const root = new URL('../', script.src);
  const url = (path) => new URL(path, root).href;

  // title, when to use it, how, what you leave with, related screen
  const TOOLS = {
    classic2: ['סימון קטגוריות בטקסט', 'כשרוצים לסמן איפה בדיוק בטקסט קצר מופיעה תבנית.', 'בחרו קטגוריה, סמנו את כל המופעים שלה ובדקו אם הקריאה שלכם מדויקת.', 'זיהוי תבנית בתוך טקסט, ולא רק במשפט בודד.', 'practice', 'תרגול חופשי'],
    classic: ['זיהוי תבנית, שאלה ויעד', 'כשרוצים לעבוד על משפט אחד בשלבים, או להיבחן עם זמן.', 'שמעו משפט, בחרו שאלת בירור, ואז את הבעיה הלשונית ואת היעד.', 'קשר ברור בין התבנית, השאלה והמידע שחסר.', 'practice', 'תרגול חופשי'],
    breen: ['מעבדת טבלת ברין', 'כשרוצים לזכור איפה כל תבנית יושבת בטבלה.', 'התחילו במצב לימוד, ורק אחר כך עברו לתרגול עם זמן.', 'התמצאות מהירה בין תבניות קרובות.', 'categories', 'מילון התבניות'],
    triples: ['שלשות חיות', 'כשקשה להבחין בין שלוש תבניות קרובות.', 'קראו את המשפט והשוו בין האפשרויות. הסתמכו על מה שנאמר, לא על ניחוש כוונות.', 'הבחנה מנומקת בין תבניות מאותה שלשה.', 'practice', 'תרגול חופשי'],
    iceberg: ['עצי קרחון', 'כשרוצים להבחין בין מה שנאמר לבין מה שהשלמנו מתחתיו.', 'בחרו תבנית, בדקו את ההשלמה המוצעת ופתחו ענף חלופי.', 'שאלת בירור אחת שנולדה מתוך ההקשר.', 'prismlab', 'פריזמות'],
    scenario: ['תמונות מחיי היום', 'כשרוצים להגיב בתוך סצנה ולראות איך זה נוחת.', 'קראו את ההקשר לפני הבחירה, והשוו בין התגובות.', 'הסבר לבחירה, ולא רק תשובה נכונה.', 'conversation', 'סיטואציות'],
    radar: ['רדאר הקשר', 'כשוויכוח נתקע ושני הצדדים מדברים על דברים שונים.', 'שחזרו מה כל צד חשב שקורה, ובחרו תגובה שמחזירה קרקע משותפת.', 'ההקשר שהיה חסר לפני שמגיבים למילים.', 'conversation', 'סיטואציות'],
    morpher: ['מעבדת שינוי ניסוח', 'כשרוצים לראות מה קורה כשמשנים מילה אחת.', 'בחרו שינוי אחד ובדקו מה נשמר ומה נוסף. שינוי ניסוח אינו משנה עובדות.', 'שני ניסוחים, וההבדל ביניהם.', 'levers-lab', 'מעבדת המנופים'],
    verb: ['פירוק פועל עמום', 'כשפועל כמו "נתקע" או "התמודד" לא מספר מה קרה.', 'פרקו פועל אחד לתנאים, לטריגר ולפעולה שאפשר לצלם.', 'תיאור שאפשר להבין או לבצע.', 'blueprint', 'בונה צעדים'],
    interview: ['משחק הפירוק: 15 שאלות', 'כשרוצים לתשאל מטופל על פועל אחד מכל הכיוונים.', 'בחרו שאלה, קבלו תשובה ושבצו אותה במקום המתאים בלוח.', 'תמונה מלאה של פעולה אחת.', 'gforce-clinic', 'קליניקת G-Force'],
    prism: ['מפת הכרח בפריזמות', 'כשרוצים לעבור על משפט משני צדדיו, רמה אחר רמה.', 'בחרו תבנית, קראו את הפתיח ועברו שלב אחר שלב.', 'שאלה אחת ותנועה ברורה קדימה.', 'prismlab', 'פריזמות'],
    research: ['מחקר פריזמות בשרשרת', 'כשרוצים לחקור הנחה אחת לעומק.', 'סמנו מילים, בחרו פריזמה ושאלו. התשובה הופכת למשפט הבא.', 'סיכום של ראיות, סיבות ומשמעות.', 'prismlab', 'פריזמות'],
  };
  const key = script.dataset.tool;
  const tool = TOOLS[key];
  if (!tool) { console.error('app-frame: unknown tool', key); return; }

  // Help that a tool keeps for its own help button; the frame's CSS hides it inline.
  const OWN_HELP = '[data-trainer-help-content], [class*="theory-bridge"], .cc-help-box, .cc-round-guide, .cc-flow-guide';

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  function ownHelp() {
    return [...document.querySelectorAll(OWN_HELP)].filter((node) => !node.closest('.app-help')).slice(0, 6).map((node) => {
      const copy = node.cloneNode(true);
      copy.hidden = false;
      copy.querySelectorAll('[hidden]').forEach((part) => { part.hidden = false; });
      copy.querySelectorAll('[id]').forEach((part) => part.removeAttribute('id'));
      copy.querySelectorAll('details').forEach((part) => { part.open = true; });
      copy.querySelectorAll('button, input, select, textarea').forEach((part) => part.remove());
      return el('section', { className: 'app-help-own' }, copy);
    });
  }

  function openHelp() {
    const [title, when, how, output, relatedId, relatedLabel] = tool;
    const dialog = el('dialog', { className: 'app-help' });
    dialog.setAttribute('aria-label', `עזרה: ${title}`);
    const facts = el('dl', {}, ...[['מתי', when], ['איך', how], ['מה יוצא מזה', output],
      ['גלוי ונסתר', 'הגלוי הוא מה שנאמר במילים. הנסתר הוא השלמה אפשרית של המקשיב, ולכן בודקים אותו עם האדם.']]
      .flatMap(([term, text]) => [el('dt', { textContent: term }), el('dd', { textContent: text })]));
    const close = el('button', { type: 'button', className: 'app-help-close', textContent: 'סגירה' });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => dialog.remove());
    dialog.append(el('div', { className: 'app-help-body' },
      el('div', { className: 'app-help-head' }, el('h2', { textContent: title }), close),
      facts,
      el('a', { href: url(`index.html#${relatedId}`), textContent: `להמשיך באפליקציה: ${relatedLabel}` }),
      el('a', { href: url('index.html#feedback'), textContent: 'משוב על הכלי הזה' }),
      ...ownHelp()));
    document.body.append(dialog);
    dialog.showModal();
  }

  // The same short explanatory storyboard on the standalone legacy exercises.
  function mountIntro(bar) {
    const storageKey = 'meta-intro-v1:legacy-' + key;
    const wasSeen = () => { try { return localStorage.getItem(storageKey) === '1'; } catch { return false; } };
    const remember = () => { try { localStorage.setItem(storageKey, '1'); } catch { /* optional */ } };
    const beats = [['🎯', 'מתי משתמשים?', tool[1]], ['🧩', 'איך מתרגלים?', tool[2]], ['✅', 'מה לוקחים מכאן?', tool[3]]];
    const shell = el('section', { className: 'app-intro', dir: 'rtl' });
    shell.setAttribute('aria-label','פתיח מונפש קצר');
    let frame = 0, elapsed = 0, timer = 0, playing = false;
    const stop = () => { if(timer) window.clearInterval(timer); timer = 0; playing = false; };
    const compact = () => {
      stop(); remember(); shell.replaceChildren();
      const replay=el('button',{type:'button',className:'app-intro-replay',textContent:'▶ פתיח קצר: איך זה עובד (12 שנ׳)'});
      replay.addEventListener('click', () => start(true)); shell.append(replay);
    };
    const render = () => {
      const [icon,heading,copy]=beats[frame];
      shell.replaceChildren();
      const skip=el('button',{type:'button',textContent:'להמשיך לכלי ←',className:'app-intro-skip'});
      skip.addEventListener('click',compact);
      const head=el('div',{className:'app-intro-head'},el('strong',{textContent:'פתיח קצר · '+tool[0]}),skip);
      const art=el('div',{className:'app-intro-art',textContent:icon});
      art.setAttribute('aria-hidden','true'); art.dataset.phase=frame;
      const caption=el('div',{className:'app-intro-caption'},el('strong',{textContent:heading}),el('p',{textContent:copy})); caption.setAttribute('aria-live','polite');
      const stage=el('div',{className:'app-intro-stage'},art,caption);
      const controls=el('div',{className:'app-intro-controls'});
      beats.forEach((b,i)=>{
        const button=el('button',{type:'button',textContent:String(i+1)});
        button.setAttribute('aria-label',b[1]); if(i===frame)button.setAttribute('aria-current','step');
        button.addEventListener('click',()=>{stop();frame=i;elapsed=i*4000;render()});controls.append(button);
      });
      const play=el('button',{type:'button',textContent:playing?'Ⅱ השהה':elapsed>=12000?'↻ שוב':'▶ נגן'});
      play.addEventListener('click',()=>{
        if(playing){stop();render()}else{if(elapsed>=12000){elapsed=0;frame=0}run();render()}
      });controls.append(play);
      shell.append(head,stage,controls);
    };
    const run=()=>{
      stop();playing=true;timer=window.setInterval(()=>{
        elapsed=Math.min(12000,elapsed+250);
        const next=Math.min(2,Math.floor(elapsed/4000));
        if(next!==frame){frame=next;render()}
        if(elapsed>=12000){stop();remember();render()}
      },250);
    };
    function start(explicit) {
      stop();frame=0;elapsed=0;
      const reduced=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(explicit||!reduced)run();
      render();
    }
    bar.after(shell);
    if(wasSeen())compact();else start(false);
    window.addEventListener('pagehide',stop,{once:true});
  }

  function mount() {
    if (document.querySelector('.app-bar')) return;
    document.title = `${tool[0]} | Meta Model Gym`;
    // The app's feedback screen reads this (src/lib/lastScreen.ts).
    try { sessionStorage.setItem('lastScreen', `כלים שמורים: ${tool[0]}`); } catch { /* storage unavailable */ }
    const logo = el('a', { className: 'app-bar-logo', href: url('index.html#home') });
    logo.setAttribute('aria-label', 'Meta Model Gym, לדף הבית');
    logo.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 4v16M12 4v16M18 4v16M3.500 15h5M9.500 8h5M15.500 12h5"/></svg>';
    const restart = el('button', { type: 'button', textContent: 'מהתחלה' });
    restart.addEventListener('click', () => window.location.reload());
    const help = el('button', { type: 'button', textContent: 'עזרה' });
    help.addEventListener('click', openHelp);
    const bar = el('header', { className: 'app-bar', dir: 'rtl' },
      logo,
      el('div', { className: 'app-bar-title' }, el('a', { href: url('index.html#legacy-tools'), textContent: 'כלים שמורים' }), el('strong', { textContent: tool[0] })),
      el('nav', { ariaLabel: 'פעולות הכלי' }, restart, help));
    document.body.prepend(bar);
    mountIntro(bar);
    // Last in the document, so the shared look wins over each tool's own styles.
    document.body.append(el('link', { rel: 'stylesheet', href: url('css/app-frame.css') }));
  }

  // The tools add XP to the same record as the app (src/store/progress.ts reads it).
  const PROGRESS_KEY = 'userProgress';
  const readProgress = () => {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch { return {}; }
  };
  const summary = () => { const p = readProgress(); return { xp: p.xp || 0, streak: p.streak || 0 }; };
  const day = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  window.MetaGamification = {
    addXP(amount) {
      const gained = Math.max(0, Math.floor(Number(amount) || 0));
      if (!gained) return summary();
      const p = { schemaVersion: 1, xp: 0, streak: 0, badges: [], sessions: 0, lastSessionDate: null, ...readProgress() };
      const now = new Date();
      const today = day(now);
      if (p.lastSessionDate !== today) {
        const yesterday = day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
        p.streak = p.lastSessionDate === yesterday ? p.streak + 1 : 1;
        p.lastSessionDate = today;
      }
      p.xp += gained;
      try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch { /* storage unavailable */ }
      return summary();
    },
    getSummary: summary,
  };

  // Tools that build their page on DOMContentLoaded register first; mount after them.
  const start = () => setTimeout(mount, 0);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
