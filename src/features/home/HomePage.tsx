import { useEffect, useState } from 'react';
import { Icon } from '../../components/Icon';
import { SPACES } from '../../spaces';
import { BRIDGE_UPDATED_EVENT, dueBridgeReviews, loadBridgeCards } from '../../store/bridgeStore';
import { CourseDoor } from './CourseDoor';
import { HeroLever } from './HeroLever';
import { PathChooser } from './PathChooser';
import './home.css';
import { dueReviews, isoDay, loadDailyState } from '../../lib/dailySet';
import { CONVERSATION_SKILLS } from '../../data/conversationSkills';
import { CONVERSATION_SCENARIOS } from '../../data/conversationScenarios';
import { recommendScenario } from '../../lib/conversationLearning';
import { useConversationLearning } from '../../store/conversationLearning';
import { loadTalks, waitingTalk } from '../../store/ownTalks';
import { loadIdeas } from '../../store/ideasStore';
import { useProgress } from '../../store/useProgress';

export function HomePage() {
  const { learning, markTransfer, stored } = useConversationLearning();
  const [bridgeCards, setBridgeCards] = useState(loadBridgeCards);
  useEffect(() => {
    const update = () => setBridgeCards(loadBridgeCards());
    window.addEventListener(BRIDGE_UPDATED_EVENT, update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener(BRIDGE_UPDATED_EVENT, update); window.removeEventListener('storage', update); };
  }, []);
  const bridgeDue = dueBridgeReviews(bridgeCards).length;
  const { progress } = useProgress();
  const recommended = recommendScenario(learning);
  const pending = [...learning.sessions].reverse().find((s) => s.transfer === 'planned');
  const pendingScenario = CONVERSATION_SCENARIOS.find((s) => s.id === pending?.scenarioId);
  const isNew = progress.sessions === 0 && learning.sessions.length === 0;
  const practised = CONVERSATION_SKILLS.filter((skill) => learning.skills[skill.id]).length;
  const due = CONVERSATION_SKILLS.filter((skill) => {
    const evidence = learning.skills[skill.id];
    return evidence && evidence.dueAt <= Date.now();
  }).length;
  const go = (id: string) => { window.location.hash = id; };
  const ideas = loadIdeas();
  const talk = waitingTalk(loadTalks());
  const daily = loadDailyState();
  const today = isoDay();
  const dailyDone = daily.completedDays.includes(today);
  const dailyDue = dueReviews(daily, today).length;

  return <div className="learning-page home">
    <HeroLever />
    <PathChooser />
    <section className="home-today" aria-labelledby="today-title">
      <div>
        <h2 id="today-title">{dailyDone ? 'הסט של היום הושלם' : 'שש דקות להיום'}</h2>
        <p>{dailyDue ? `${dailyDue} משפטים מחכים לחזרה.` : 'שמונה פריטים: לזהות, לשאול, ולנסח שאלה משלכם.'}</p>
      </div>
      <div className="learning-actions">
        <button className="btn btn-primary" onClick={() => go('daily-set')}>{dailyDone ? 'עוד סט' : 'לסט היומי'}</button>
        <button className="btn btn-secondary" onClick={() => go('my-talk')}>{talk ? 'איך הלכה השיחה שהכנתם?' : 'להכין שיחה שלכם'}</button>
        <button className="btn btn-secondary" onClick={() => go('ideas')}>{ideas.plan ? 'הניסוי שלכם להיום' : 'רעיון אחד להיום'}</button>
        {!isNew && <button className="btn btn-secondary" onClick={() => go('conversation')}>אימון שיחה: {recommended.title}</button>}
        {bridgeDue > 0 && <button type="button" className="btn btn-secondary" onClick={() => go('bridge')}>{bridgeDue} חזרות במלכוד כפול</button>}
      </div>
    </section>
    {pending && pendingScenario && <section className="card learning-transfer"><h3>מהתרגיל לחיים</h3><p>{pendingScenario.transferCue}</p><p className="learning-muted">בשיחה יומיומית שמתאימה לכך, ובהסכמת האדם. אפשר לבחור להקשיב בלבד.</p><div className="learning-actions"><button className="btn btn-primary" onClick={() => markTransfer(pending.id, 'tried')}>ניסיתי בשיחה</button><button className="btn btn-secondary" onClick={() => markTransfer(pending.id, 'not-yet')}>לא התאים הפעם</button></div><p className="learning-muted">זהו דיווח עצמי על ניסיון, ללא ציון וללא שמירת פרטי השיחה.</p></section>}
    <div className="home-folds">
    <details className="home-fold">
      <summary><strong>מה אנחנו מתרגלים?</strong><span>{practised === 0 ? `${CONVERSATION_SKILLS.length} מיומנויות שיחה` : `${practised} מתוך ${CONVERSATION_SKILLS.length} תורגלו${due ? ` · ${due} לחזרה` : ''}`}</span></summary>
      <div className="learning-skill-list">{CONVERSATION_SKILLS.map((skill) => {
        const evidence = learning.skills[skill.id];
        return <article key={skill.id} className="learning-skill"><div><h4>{skill.title}</h4><p>{skill.detail}</p></div><span>{!evidence ? 'עוד לא תורגל' : `${evidence.helpful}/${evidence.attempts} בחירות מתאימות · ${evidence.contexts.length} הקשרים`}</span><small>{evidence ? evidence.dueAt <= Date.now() ? 'מומלץ לחזור על המיומנות' : `חזרה מ־${new Date(evidence.dueAt).toLocaleDateString('he-IL')}` : 'מתחילים באימון קצר'}</small></article>;
      })}</div>
      <p className="learning-muted">המעקב מציג ביצוע בתרגילים. חזרות מתוזמנות לפי כלל למידה פשוט; אינן מבחן הסמכה או הוכחה להטמעה.</p>
    </details>
    <details className="home-fold"><summary><strong>לומדים בקורס?</strong><span>לפתוח לפי הפרק</span></summary><CourseDoor /></details>
    <details className="home-fold">
      <summary><strong>כל המרחבים</strong><span>{SPACES.length - 1} מרחבים</span></summary>
      <div className="home-tool-list">{SPACES.filter((space) => space.id !== 'home').map((space) => <button type="button" className="home-tool" key={space.id} onClick={() => go(space.tabs[0].id)}><Icon name={space.icon} /><span className="home-tool-text"><strong>{space.label}</strong><small>{space.hint}</small></span></button>)}</div>
    </details>
    </div>
    {!isNew && <div className="learning-summary"><span>{progress.sessions} אימונים הושלמו</span><span>{progress.xp} נקודות תרגול</span><span>{learning.sessions.filter((s) => s.transfer === 'tried').length} ניסיונות בשיחה (דיווח עצמי)</span></div>}
    <p className="learning-muted">המעקב נשמר בדפדפן הזה. ניסוח חופשי באימון אינו נשמר.</p>
    <p className="home-feedback"><strong>משהו עבד לכם, או נתקעתם?</strong> <a href="#feedback">לכתוב לנו או לשתף חבר</a></p>
    {!stored && <p role="alert">הדפדפן לא אפשר לשמור את המעקב. הוא זמין כרגע עד סגירת העמוד.</p>}
  </div>;
}
