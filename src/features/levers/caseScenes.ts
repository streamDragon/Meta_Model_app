import type { LeverCase } from './leverCases';
import type { ActionZone, InnerZone, Notch } from './leverEngine';

export type SceneStage = 'fear' | 'event' | 'step' | 'detached';
export const FRAMES = ['fear', 'event', 'step'] as const;
type Frame = typeof FRAMES[number];

type SceneStory = Record<Frame, string>;

export const CASE_STORIES: Record<string, SceneStory> = {
  work: {
    fear: 'אולי ידחו אותי, אשאר לבד ואאבד את מקומי בעבודה.',
    event: 'המנהל לא ענה על שתי הודעות השבוע.',
    step: 'אשאל את המנהל מה קרה לשתי ההודעות.',
  },
  couple: {
    fear: 'אולי היא כבר לא אוהבת אותי, תעזוב ואשאר לבד.',
    event: 'אתמול בערב היא הסתכלה בטלפון בזמן שדיברתי.',
    step: 'אשאל אותה מה קרה בזמן שדיברתי, ואספר שנפגעתי.',
  },
  study: {
    fear: 'אולי אכשל במבחן, אאכזב את כולם והעתיד שלי ייסגר.',
    event: 'יש לי מבחן ביום חמישי, ויש חומר שאני צריך לתרגל.',
    step: 'אתרגל שאלה אחת ואבדוק איפה אני צריך להשתפר.',
  },
  parent: {
    fear: 'אולי אצעק שוב, הילד יתרחק ממני והקשר בינינו ייפגע.',
    event: 'הבוקר הבן שלי המשיך לשחק ולא אסף את המשחקים כשביקשתי.',
    step: 'אבקש ממנו לאסוף יחד לפני שהוא מתחיל לשחק.',
  },
  friends: {
    fear: 'אולי החברים לא ירצו אותי יותר ואשאר לבד.',
    event: 'אתמול ראיתי תמונה של שלושה חברים שנפגשו בלעדיי.',
    step: 'אכתוב לגיא ואשאל בעדינות על המפגש.',
  },
  help: {
    fear: 'אולי ילעגו לי ויפסיקו לסמוך עליי בעבודה.',
    event: 'הדוח שלי תקוע, בעיקר בסעיף השלישי.',
    step: 'אשאל את רותי על הסעיף השלישי בדוח.',
  },
};

const LABELS: Record<SceneStage, string> = {
  fear: 'מה אני חושש שיקרה?',
  event: 'האירוע שאפשר לברר',
  step: 'צעד מעשי שאפשר לנסות',
  detached: 'ריחוק — לא בהכרח פתרון',
};

export function wordSceneStage(notches: readonly Notch[]): SceneStage {
  if (notches.every(n => n === 2)) return 'step';
  return notches.some(n => n > 0) ? 'event' : 'fear';
}

export function actionSceneStage(zone: ActionZone): SceneStage {
  return zone === 'opening' ? 'step' : zone === 'closed' || zone === 'guarded' ? 'fear' : 'event';
}

export function innerSceneStage(zone: InnerZone): SceneStage {
  return zone === 'flooded' ? 'fear' : zone === 'room' ? 'step' : zone === 'detached' ? 'detached' : 'event';
}

export function caseSceneCopy(item: LeverCase, stage: SceneStage) {
  return {
    label: LABELS[stage],
    detail: stage === 'detached'
      ? 'האירוע עדיין קיים, אבל כרגע אני רחוק מהרגש ומהאפשרות לפעול.'
      : CASE_STORIES[item.id][stage],
  };
}

