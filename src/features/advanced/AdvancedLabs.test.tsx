// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import radar from '../../../data/triples-radar-scenarios.json';
import row2 from '../../../data/breen-triples.json';
import { SENTENCE_CASES } from './sentenceCases';
import { BRIDGE_CASES } from './bridgeCases';
import { BreenLab, TriplesRadar, FeelingBridge, SentenceMap, IdentityLab, radarResult } from './AdvancedLabs';
import { SPACES } from '../../spaces';
afterEach(cleanup);
describe('restored depth labs',()=>{
 it('keeps the base navigation intact and historical case banks complete',()=>{
  expect(SPACES.filter(s=>s.inBottomNav).map(s=>s.id)).toEqual(['home','levers','meta-model','talk']);
  expect([radar.categories.length,radar.scenarios.length,row2.items.length,SENTENCE_CASES.length,BRIDGE_CASES.length]).toEqual([15,15,22,8,10]);
  expect(radarResult('identity_predicates','identity_predicates')).toBe('exact');
  expect(radarResult('identity_predicates','complex_equivalence')).toBe('same_row');
  expect(radarResult('identity_predicates','mind_reading')).toBe('wrong_row');
 });
 it('credits identity extension and keeps access to both table variants',()=>{
  render(<BreenLab/>);
  expect(screen.getByText('פרדיקטים של זהות — הרחבה של חגי סופר.')).toBeTruthy();
  expect(screen.getByRole('link',{name:/מעבדת הטבלה השמורה/}).getAttribute('href')).toBe('/breen_table_lab.html');
  expect(screen.getByRole('link',{name:/שלשות חיות/}).getAttribute('href')).toBe('/living_triples_trainer.html');
 });
 it('opens the correct radar row, gives exact feedback and advances',()=>{
  render(<TriplesRadar/>);
  const id=radar.scenarios[0].correctCategory, idx=radar.categories.findIndex(c=>c.id===id);
  fireEvent.click(screen.getByRole('button',{name:'שורה '+(Math.floor(idx/3)+1)}));
  fireEvent.click(screen.getByRole('button',{name:radar.categories[idx].labelHe}));
  expect(within(screen.getByRole('status')).getByText('בדיוק!')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'הבא'}));
  expect(screen.getByText(radar.scenarios[1].clientText)).toBeTruthy();
 });
 it('reveals three sentence layers then offers intervention and reformulation',()=>{
  render(<SentenceMap/>);
  for(const name of ['חוץ · מה קרה','פנים · מה נחווה','קשר · מה מבקשים בשיחה'])fireEvent.click(screen.getByRole('button',{name}));
  fireEvent.click(screen.getAllByRole('button',{name:'פנים · מה נחווה'})[1]);
  fireEvent.click(screen.getByRole('button',{name:'פתחו ניסוח מחדש'}));
  expect(screen.getByText(SENTENCE_CASES[0].reformulation.integratedParagraph)).toBeTruthy();
 });
 it('compares the same external reality and lets the learner choose a route and a next step',()=>{
  render(<IdentityLab/>);
  const comparison=screen.getByRole('region',{name:'השוואת מרחב האפשרויות'});
  expect(within(comparison).getByText('אותה מציאות. שתי מפות.')).toBeTruthy();
  expect(within(comparison).getByText('מחיר חיצוני · נשאר קבוע')).toBeTruthy();
  const map=()=>screen.getByRole('button',{name:/מפת מרחב האפשרויות/});
  const before=map().getAttribute('aria-label');
  fireEvent.click(screen.getByRole('button',{name:/אירוע שאפשר לבדוק/}));
  expect(map().getAttribute('aria-label')).not.toBe(before);
  fireEvent.click(within(comparison).getByRole('button',{name:/שינוי משותף/}));
  expect(within(comparison).getByText('אפשר לברר או להציע שינוי; ההחלטה והתוצאה אינן בשליטתי בלבד.')).toBeTruthy();
  fireEvent.change(within(comparison).getByLabelText('מה אני מוכן או מוכנה לנסות בפועל?'),{target:{value:'אשאל מה נדרש'}});
  expect(within(comparison).getByText(/הצעד שלי מתוך תיאור האירוע: אשאל מה נדרש/)).toBeTruthy();
 });
 it('allows a full feeling-language bridge exercise',()=>{
  render(<FeelingBridge/>);
  const c=BRIDGE_CASES[0],next=()=>fireEvent.click(screen.getByRole('button',{name:'המשך'}));
  fireEvent.click(screen.getByRole('button',{name:c.hotPhrases[0]}));next();
  fireEvent.click(screen.getByRole('button',{name:c.outerSuggestions[0]}));next();
  fireEvent.click(screen.getByRole('button',{name:c.innerSuggestions[0]}));next();
  next();fireEvent.click(screen.getByRole('button',{name:'כן, זה זה'}));next();
  fireEvent.change(screen.getByLabelText('התובנה שלי'),{target:{value:'בדקתי את הפער'}});
  fireEvent.change(screen.getByLabelText('שאלה או פעולה קטנה להמשך'),{target:{value:'אשאל שאלה'}});
  expect(screen.getByRole('status')).toBeTruthy();
 });
});
