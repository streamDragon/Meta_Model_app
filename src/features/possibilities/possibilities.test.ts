import { describe,expect,it } from 'vitest';
import { GUIDED_CASES } from '../../data/guidedCases';
import { LEVER_CASES } from '../levers/leverCases';
import { worldFromWords } from '../levers/leverEngine';
import { explore,initialLens,mapFor,guidedMapState,leverMapState } from './possibilities';

describe('the fictional possibility space',()=>{
 it('gives each existing case six meaningful routes, including external constraints',()=>{
  for(const item of [...GUIDED_CASES,...LEVER_CASES]){
   const paths=mapFor(item.id,guidedMapState(6,'context')).paths;
   expect(paths).toHaveLength(6);
   expect(new Set(paths.map(p=>p.id)).size).toBe(6);
   expect(paths.every(p=>p.gain&&p.externalPrice&&p.internalPrice&&p.identity&&p.alternative&&p.condition)).toBe(true);
   expect(paths.find(p=>p.id==='big')?.access).toBe('conditional');
   expect(paths.find(p=>p.id==='withdraw')?.access).toBe('available');
  }
 });
 it('changes when the facts and assumptions change, and differs by situation',()=>{
  const first=guidedMapState(0,'start'),one=guidedMapState(1,'new fact'),end=guidedMapState(6,'new possibilities');
  const count=(id:string,s:ReturnType<typeof guidedMapState>)=>mapFor(id,s).paths.filter(p=>p.access==='available').length;
  expect(count('pupil',one)).toBeGreaterThan(count('pupil',first));
  expect(count('raise',one)).not.toBe(count('pupil',one));
  expect(count('grandpa',end)).toBeGreaterThan(count('grandpa',first));
 });
 it('keeps identity and external costs separate, with a possible internal shift',()=>{
  const start=guidedMapState(0,'initial'), end=guidedMapState(6,'expanded');
  const before=mapFor('grandpa',start).paths.find(p=>p.id==='step')!;
  const after=mapFor('grandpa',end).paths.find(p=>p.id==='step')!;
  expect(before.externalCost).toBe('קטן');
  expect(before.internalCost).toBe('משמעותי');
  expect(after.internalCost).toBe('בינוני');
  expect(after.externalCost).toBe(before.externalCost);
  expect(after.externalPrice).toBe(before.externalPrice);
  expect(before.identity).toContain('מכובד');
  expect(mapFor('grandpa',end).paths.find(p=>p.id==='withdraw')?.internalCost).toBe('משמעותי');
  expect(mapFor('grandpa',end).paths.find(p=>p.id==='big')?.access).toBe('conditional');
 });
 it('responds to lever movement while external outcomes stay conditional',()=>{
  for(const item of LEVER_CASES){
   const start=worldFromWords(item.words.map(w=>({kind:w.kind,notch:0})));
   const end=worldFromWords(item.words.map(w=>({kind:w.kind,notch:2})));
   const a=mapFor(item.id,leverMapState('word','start',start,[0,0,0]));
   const b=mapFor(item.id,leverMapState('word','end',end,[1,1,1]));
   expect(b.paths.filter(p=>p.access==='available').length).toBeGreaterThan(a.paths.filter(p=>p.access==='available').length);
   expect(b.paths.find(p=>p.id==='big')?.access).toBe('conditional');
  }
 });
});

it('lets resources change options without guaranteeing external results',()=>{
 const start=guidedMapState(0,'start');
 for(const item of [...GUIDED_CASES,...LEVER_CASES]){
  const routes=explore(item.id,start,{...initialLens,person:true});
  expect(routes[4].access).toBe('available');
  expect(routes[5].access).toBe('conditional');
 }
});

it('changing the framing alone does not erase the resources, initiative or external conditions already present',()=>{
 const rich=guidedMapState(6,'known facts');
 const narrowed={...rich,specificity:.12,flexibility:.12};
 const actual=explore('study',rich,{...initialLens,frame:1});
 const expected=mapFor('study',narrowed).paths;
 expect(actual.map(p=>p.access)).toEqual(expected.map(p=>p.access));
 expect(actual.map(p=>p.externalPrice)).toEqual(mapFor('study',rich).paths.map(p=>p.externalPrice));
 expect(actual[5].access).toBe('conditional');
});
