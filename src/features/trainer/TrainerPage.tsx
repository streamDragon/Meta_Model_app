import { useCallback, useEffect, useRef, useState } from 'react';
import { content } from '../../data/content';
import type { PracticeStatement, ViolationFamily } from '../../types';
import {
  buildTrainerQuestions,
  CATEGORY_HINTS,
  CATEGORY_LABELS,
  completionMessage,
  completionNextFocus,
  DIFFICULTY_HINTS,
  successRate,
  XP_PER_CORRECT,
} from '../../lib/trainer';
import {
  buildHiddenMcqOptions,
  buildSurfaceMcqOptions,
  evaluateLayeredAnswer,
  layeredScoreSummary,
  PARTIAL_LAYERED_XP,
  patternNameHe,
  toLayeredStatement,
  type LayeredAnswerResult,
} from '../../lib/violationLayers';
import { revealElement } from '../../lib/reveal';
import { useProgress } from '../../store/useProgress';
import { usePracticeLaunch } from '../../store/practiceLaunch';
import { useHint } from '../../store/hint';
import { HowItWorks } from '../../components/HowItWorks';
import { SurfaceHiddenPrinciple } from '../../components/SurfaceHiddenPrinciple';
import teacherImg from '../../assets/teacher.png';
import { characterFor } from '../../lib/characters';

type Phase = 'idle' | 'active' | 'complete';
type AnswerStep = 'surface' | 'hidden';

export function TrainerPage() {
  const { addXP, recordSession } = useProgress();
  const { request, consume } = usePracticeLaunch();
  const { showHint } = useHint();

  const [selectedCategory, setSelectedCategory] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [questions, setQuestions] = useState<PracticeStatement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState<ViolationFamily[]>([]);
  const [answerStep, setAnswerStep] = useState<AnswerStep>('surface');
  const [selectedSurface, setSelectedSurface] = useState<ViolationFamily | null>(null);
  const [selectedHidden, setSelectedHidden] = useState<ViolationFamily | null>(null);
  const [answerResult, setAnswerResult] = useState<LayeredAnswerResult | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [partialCount, setPartialCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [sessionXP, setSessionXP] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const questionRef = useRef<HTMLDivElement | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const completeRef = useRef<HTMLDivElement | null>(null);
  const [scrollTarget, setScrollTarget] = useState<'question' | 'feedback' | 'complete' | null>(null);

  useEffect(() => {
    if (!scrollTarget) return;
    const el =
      scrollTarget === 'question'
        ? questionRef.current
        : scrollTarget === 'feedback'
          ? feedbackRef.current
          : completeRef.current;
    revealElement(el);
    setScrollTarget(null);
  }, [scrollTarget]);

  const startTrainer = useCallback(
    (categoryId: string) => {
      const sessionQuestions = buildTrainerQuestions(
        content.practice_statements,
        categoryId,
      );
      if (sessionQuestions.length === 0) {
        showHint('אין משפטים לקטגוריה זו');
        return;
      }
      setQuestions(sessionQuestions);
      setCurrentIndex(0);
      setOptions(buildSurfaceMcqOptions(sessionQuestions[0]));
      setAnswerStep('surface');
      setSelectedSurface(null);
      setSelectedHidden(null);
      setAnswerResult(null);
      setCorrectCount(0);
      setPartialCount(0);
      setAnsweredCount(0);
      setSessionXP(0);
      setHintText(null);
      setPhase('active');
      setScrollTarget('question');
    },
    [showHint],
  );

  // Cross-feature launch from the Categories page.
  useEffect(() => {
    if (!request) return;
    setSelectedCategory(request.categoryId);
    startTrainer(request.categoryId);
    consume();
  }, [request, startTrainer, consume]);

  const question = phase === 'active' ? questions[currentIndex] : null;
  const layeredQuestion = question ? toLayeredStatement(question) : null;

  const handleSelect = (option: ViolationFamily) => {
    if (!question || answerResult) return;
    if (answerStep === 'surface') {
      setSelectedSurface(option);
      setAnswerStep('hidden');
      setOptions(buildHiddenMcqOptions(question));
      setHintText(null);
      return;
    }

    if (selectedHidden !== null) return;
    setSelectedHidden(option);
    const result = evaluateLayeredAnswer(question, selectedSurface, option);
    setAnswerResult(result);
    setAnsweredCount((n) => n + 1);
    if (result.status === 'full') {
      setCorrectCount((n) => n + 1);
    } else if (result.status === 'partial') {
      setPartialCount((n) => n + 1);
    }
    if (result.xp > 0) {
      setSessionXP((xp) => xp + result.xp);
      addXP(result.xp);
    }
    setScrollTarget('feedback');
  };

  const handleNext = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= questions.length) {
      setPhase('complete');
      recordSession();
      setScrollTarget('complete');
      return;
    }
    setCurrentIndex(nextIndex);
    setOptions(buildSurfaceMcqOptions(questions[nextIndex]));
    setAnswerStep('surface');
    setSelectedSurface(null);
    setSelectedHidden(null);
    setAnswerResult(null);
    setHintText(null);
    setScrollTarget('question');
  };

  const resetTrainer = () => {
    setPhase('idle');
    setQuestions([]);
    setCurrentIndex(0);
    setAnswerStep('surface');
    setSelectedSurface(null);
    setSelectedHidden(null);
    setAnswerResult(null);
    setCorrectCount(0);
    setPartialCount(0);
    setAnsweredCount(0);
    setSessionXP(0);
    setHintText(null);
  };

  const showTrainerHint = () => {
    if (!question) return;
    if (answerStep === 'hidden') {
      const layered = toLayeredStatement(question);
      setHintText(
        [
          'ההפרה המסתתרת אינה חייבת להופיע במילים עצמן.',
          layered.layeringNoteHe ?? '',
          `קריאה אפשרית: ${layered.hiddenViolations
            .map((layer) => CATEGORY_LABELS[layer.family])
            .join(' / ')}`,
        ].join('\n'),
      );
      return;
    }
    setHintText(
      `${CATEGORY_HINTS[question.category] ?? ''}\nרמת קשיות: ${DIFFICULTY_HINTS[question.difficulty]}`,
    );
  };

  const rate = successRate(correctCount * 2 + partialCount, answeredCount * 2);
  const finalScore = layeredScoreSummary(correctCount, partialCount, questions.length);
  const finalRate = finalScore.rate;

  const chips = [
    { id: '', label: 'כל הקטגוריות', accent: 'all' },
    ...content.categories.map((c) => ({
      id: c.id,
      label: c.hebrew_name || c.name,
      accent: c.id,
    })),
  ];

  const focusCategory = content.categories.find((c) => c.id === selectedCategory);

  return (
    <div className="workbench">
      <div className="workbench-main card">
        <h2>תרגול דינאמי 🎮</h2>
        <p className="subtitle">לומדים להבחין בין דפוס במילים לבין פירוש שנוסף בהקשר של התרגיל.</p>

        <div className="feature-brief">
          <span>
            <strong>מטרה:</strong> לזהות במהירות את סוג ההפרה.
          </span>
          <span>
            <strong>תוצר:</strong> שאלה טובה יותר ומשוב מידי.
          </span>
        </div>

        <div id="category-chip-list" className="category-chip-list" aria-label="בחירת קטגוריה מהירה">
          {chips.map((chip) => (
            <button
              key={chip.id || 'all'}
              type="button"
              className={`category-chip ${chip.id === selectedCategory ? 'active' : ''}`}
              data-category={chip.id}
              data-accent={chip.accent}
              disabled={phase === 'active'}
              aria-pressed={chip.id === selectedCategory}
              onClick={() => setSelectedCategory(chip.id)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {phase === 'active' && question && (
          <div id="trainer-mode" className="trainer-mode">
            <div id="question-display" className="question-display" ref={questionRef}>
              <div className="question-header">
                <span className="question-counter">
                  שאלה <span id="current-q">{currentIndex + 1}</span> מתוך{' '}
                  <span id="total-q">{questions.length}</span>
                </span>
                <span className="xp-badge">+{XP_PER_CORRECT} XP / +{PARTIAL_LAYERED_XP} חצי</span>
              </div>
              <div className="progress-bar">
                <div
                  id="progress-fill"
                  className="progress-fill"
                  style={{ width: `${(currentIndex / questions.length) * 100}%` }}
                ></div>
              </div>
              {(() => {
                const speaker = characterFor(question.id + currentIndex);
                return (
                  <div className="question-speaker">
                    {speaker && (
                      <span className="speaker-figure">
                        <img src={speaker.url} alt="" aria-hidden="true" loading="lazy" />
                        <small>{speaker.name}</small>
                      </span>
                    )}
                    <p className="question-text speech-statement" id="question-text">
                      {question.statement}
                    </p>
                  </div>
                );
              })()}
            </div>

            <div className="layer-step-card" aria-live="polite">
              <span className="layer-step-kicker">
                {answerStep === 'surface' ? 'שלב 1 מתוך 2' : 'שלב 2 מתוך 2'}
              </span>
              <strong>
                {answerStep === 'surface'
                  ? 'מצאו את ההפרה העיקרית'
                  : 'מצאו את ההפרה המסתתרת'}
              </strong>
              <p>
                {answerStep === 'surface'
                  ? 'מה נמצא במילים עצמן, עוד לפני שאנחנו מוסיפים פרשנות?'
                  : layeredQuestion?.impliedFullTextHe
                    ? 'לפי ההשלמה שניתנה בתרגיל, איזה דפוס מופיע? בשיחה אמיתית שואלים ובודקים לפני שמניחים.'
                    : 'מה עוד עשוי להסתתר מאחורי המשפט, גם אם לא נאמר? בשיחה אמיתית שואלים ובודקים לפני שמניחים.'}
              </p>
              {answerStep === 'hidden' && layeredQuestion?.impliedFullTextHe && <blockquote className="learning-context"><strong>ההשלמה שניתנה בתרגיל:</strong> {layeredQuestion.impliedFullTextHe}</blockquote>}
              {selectedSurface && answerStep === 'hidden' && (
                <small>הבחירה הגלויה שלכם: {CATEGORY_LABELS[selectedSurface]}</small>
              )}
            </div>

            <div className="mcq-options" id="mcq-options">
              {options.map((option, index) => (
                <div className="mcq-option" key={option}>
                  <input
                    type="radio"
                    id={`option-${index}`}
                    className="option-input"
                    name={`mcq-${answerStep}`}
                    value={option}
                    checked={
                      answerStep === 'surface'
                        ? selectedSurface === option
                        : selectedHidden === option
                    }
                    disabled={Boolean(answerResult)}
                    onChange={() => handleSelect(option)}
                  />
                  <label htmlFor={`option-${index}`} className="option-label">
                    <span className="option-radio"></span>
                    <span className="option-text">{CATEGORY_LABELS[option]}</span>
                  </label>
                </div>
              ))}
            </div>

            {answerResult && layeredQuestion && selectedSurface && selectedHidden && (
              <div id="feedback-section" className="feedback-section visible" ref={feedbackRef}>
                <div
                  id="feedback-content"
                  className={`feedback-box ${answerResult.status === 'full' ? 'correct' : answerResult.status}`}
                >
                  <div className={answerResult.status}>
                    <strong>
                      {answerResult.status === 'full'
                        ? 'נכון - שתי השכבות זוהו'
                        : answerResult.status === 'partial'
                          ? 'חצי תשובה - שכבה אחת מדויקת'
                          : 'עדיין לא מדויק'}
                    </strong>
                    <div className="layer-feedback-grid">
                      <div className={answerResult.surfaceCorrect ? 'layer-ok' : 'layer-miss'}>
                        <small>הפרה עיקרית / גלויה</small>
                        <p>
                          <strong>{CATEGORY_LABELS[layeredQuestion.surfaceViolation.family]}</strong>
                          <br />
                          תבנית: {patternNameHe(layeredQuestion.surfaceViolation)}
                          <br />
                          ראיה במילים: "{layeredQuestion.surfaceViolation.evidenceHe}"
                          <br />
                          השאלה: "{layeredQuestion.surfaceViolation.questionHe}"
                        </p>
                        {!answerResult.surfaceCorrect && (
                          <p className="muted">בחרתם: {CATEGORY_LABELS[selectedSurface]}</p>
                        )}
                      </div>

                      <div className={answerResult.hiddenCorrect ? 'layer-ok' : 'layer-miss'}>
                        <small>הפרה מסתתרת / משתמעת</small>
                        <p>
                          {layeredQuestion.hiddenViolations.map((layer) => (
                            <span
                              className="hidden-layer-line"
                              key={`${layer.family}-${layer.subcategory}`}
                            >
                              <strong>{CATEGORY_LABELS[layer.family]}</strong> - {patternNameHe(layer)}
                              <br />
                              {layer.impliedTextHe}
                              <br />
                              השאלה: "{layer.questionHe}"
                            </span>
                          ))}
                        </p>
                        {!answerResult.hiddenCorrect && (
                          <p className="muted">בחרתם: {CATEGORY_LABELS[selectedHidden]}</p>
                        )}
                      </div>
                    </div>
                    {layeredQuestion.impliedFullTextHe && (
                      <p className="layer-implied">
                        <strong>המשפט המלא כאילו:</strong> {layeredQuestion.impliedFullTextHe}
                      </p>
                    )}
                    <p className="muted">{layeredQuestion.layeringNoteHe}</p>
                    {answerResult.xp > 0 && <p className="xp-pop">+{answerResult.xp} XP</p>}
                  </div>
                </div>
                <button type="button" id="next-question-btn" className="btn btn-primary" onClick={handleNext}>
                  השאלה הבאה ←
                </button>
              </div>
            )}

            <div id="trainer-hints" className="trainer-hints">
              <button
                id="hint-trigger"
                className="btn btn-secondary hint-button"
                onClick={showTrainerHint}
              >
                💡 רמז
              </button>
              {hintText && (
                <div id="hint-display" className="hint-display visible">
                  {hintText.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'complete' && (
          <div className="feedback-section visible" ref={completeRef}>
            <div className="trainer-complete-card">
              <div className="trainer-complete-hero">
                <span className="complete-score">{finalRate}%</span>
                <div>
                  <h2>{completionMessage(finalRate)}</h2>
                  <p>{completionNextFocus(finalRate)}</p>
                </div>
              </div>
              <div className="trainer-complete-stats">
                <div>
                  <strong>{finalScore.labelHe}</strong>
                  <span>תשובות מתוך {questions.length}</span>
                </div>
                <div>
                  <strong>+{sessionXP}</strong>
                  <span>XP בסשן</span>
                </div>
                <div>
                  <strong>
                    {focusCategory?.hebrew_name ?? 'כל הקטגוריות'}
                  </strong>
                  <span>מוקד תרגול</span>
                </div>
              </div>
              <div className="trainer-complete-actions">
                <button type="button" className="btn btn-primary" onClick={resetTrainer}>
                  תרגול נוסף
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => (window.location.hash = 'categories')}
                >
                  חיזוק קטגוריות
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => (window.location.hash = 'blueprint')}
                >
                  לבניית תוכנית
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'idle' && (
          <div id="trainer-start" className="start-section">
            <HowItWorks
              steps={[
                { icon: '📖', title: 'קראו את המשפט', detail: 'משפט יומיומי עם דפוס מוסתר' },
                { icon: '🤔', title: 'זהו את המשפחה', detail: 'מחיקה, עיוות או הכללה?' },
                { icon: '⚡', title: 'מקבלים משוב מיד', detail: 'הסבר, שאלת בירור ונקודות' },
              ]}
            ><SurfaceHiddenPrinciple compact /></HowItWorks>
            <p className="instruction">בחרו קטגוריה ולחצו כדי להתחיל</p>
            <button
              id="start-trainer-btn"
              className="btn btn-primary btn-large"
              onClick={() => startTrainer(selectedCategory)}
            >
              🎮 התחילו תרגול
            </button>
          </div>
        )}

      </div>

      <aside className="workbench-side">
        <div className="side-card">
          <h4>📊 סשן נוכחי</h4>
          <div className="practice-stats">
            <p>
              ✅ תשובות מלאות <span id="correct-count">{correctCount}</span>
            </p>
            {partialCount > 0 && (
              <p>
                ◐ תשובות חלקיות <span id="partial-count">{partialCount}</span>
              </p>
            )}
            <p>
              📈 קצב הצלחה <span id="success-rate">{rate}%</span>
            </p>
            <p>
              ⭐ XP בסשן <span id="session-xp">{sessionXP}</span>
            </p>
          </div>
        </div>

        <div className="side-card">
          <h4>🎯 מוקד התרגול</h4>
          {focusCategory ? (
            <>
              <p>
                <strong>
                  {focusCategory.icon} {focusCategory.hebrew_name}
                </strong>
              </p>
              <p className="muted">{focusCategory.description}</p>
              <p className="muted">{focusCategory.subcategories.length} תתי-דפוסים בקטגוריה זו</p>
            </>
          ) : (
            <p className="muted">
              מתרגלים על כל שלוש המשפחות: מחיקה, עיוות והכללה. בחרו קטגוריה כדי למקד
              את הסשן.
            </p>
          )}
        </div>

        <div className="side-card teacher-card">
          <img className="teacher-figure" src={teacherImg} alt="" aria-hidden="true" loading="lazy" />
          <div className="teacher-bubble">
            <strong>💡 איך מזהים?</strong>
            <p>
              מחיקה — מידע חסר. עיוות — הנחה בלי ראיות. הכללה — "תמיד / אף פעם /
              חייב". כשמתלבטים: שאלו "מה חסר לי כדי להבין את זה באמת?"
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
