import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ACCESS_LABEL, GATE_REASON, mapFor, type Access, type MapState } from './possibilities';
import './opportunity-map.css';

const GROUPS:readonly Access[]=['available','effort','conditional'];
const GROUP_TITLE:Record<Access,string>={available:'נראות נגישות',effort:'אפשריות במאמץ',conditional:'תלויות בתנאי'};
export function OpportunityMap({caseId,state,compact=false}:{caseId:string;state:MapState;compact?:boolean}) {
 const [open,setOpen]=useState(false),[picked,setPicked]=useState<string|null>(null);
 const trigger=useRef<HTMLButtonElement>(null),close=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),detailRef=useRef<HTMLElement>(null);
 const titleId=useId();
 const {scenario,paths}=mapFor(caseId,state);
 const count=paths.filter(p=>p.access==='available').length;
 const current=paths.find(p=>p.id===picked);
 useEffect(()=>{setPicked(null)},[caseId]);
 useEffect(()=>{if(open&&picked)detailRef.current?.scrollIntoView?.({block:'nearest'})},[open,picked]);
 useEffect(()=>{
   if(!open)return;
   const previous=document.body.style.overflow;
   document.body.style.overflow='hidden'; close.current?.focus();
   const onKey=(e:KeyboardEvent)=>{
     if(e.key==='Escape')setOpen(false);
     if(e.key==='Tab'&&panel.current){
       const elements=Array.from(panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]'));
       const first=elements[0],last=elements[elements.length-1];
       if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
       else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
     }
   };
   document.addEventListener('keydown',onKey);
   return()=>{document.body.style.overflow=previous;document.removeEventListener('keydown',onKey);trigger.current?.focus()};
 },[open]);
 return <>
  <button ref={trigger} type="button" className={'opportunity-trigger'+(compact?' compact':'')} onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-label={`מפת מרחב האפשרויות: ${count} מתוך ${paths.length} נגישות. לחצו להרחבה`}>
    <span className="opportunity-trigger-mark" aria-hidden="true">↗</span><span><strong>מרחב האפשרויות</strong><small>{count} מתוך {paths.length} נגישות כעת</small></span>
    {!compact&&<span className="opportunity-trigger-dots" aria-hidden="true">{paths.map(p=><i key={p.id} data-access={p.access}/>)}</span>}
  </button>
  {open&&createPortal(<div className="opportunity-backdrop" onClick={()=>setOpen(false)}>
    <div className="opportunity-sheet" ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} dir="rtl" onClick={e=>e.stopPropagation()}>
     <header className="opportunity-head"><div><h2 id={titleId}>מפת מרחב האפשרויות</h2><p>{scenario.title}</p></div><button ref={close} type="button" onClick={()=>setOpen(false)} aria-label="סגירת מפת האפשרויות">✕</button></header>
     <div className="opportunity-reality"><span>מה האדם רואה כרגע</span><strong>{state.context}</strong><p>{state.specificity>=.85?scenario.reality:'התמונה עדיין חלקית. אפשר לבדוק אילו עובדות, אנשים או תנאים חסרים.'}</p></div>
     <div className="opportunity-factors" aria-label="מה מגביל או מרחיב את המרחב">{[
       ['פירוט',state.specificity,'האירוע מוגדר','האירוע עמום'],['פירוש',state.flexibility,'יש פירוש נוסף','המסקנה עדיין נוקשה'],['קשר',state.connection,'יש מקום לשיחה','צריך לבדוק קשר וזמינות'],['יוזמה',state.initiative,'יש בסיס לצעד','עוד דרוש צעד קטן']
     ].map(([name,value,on,off])=><span key={String(name)} data-open={Number(value)>=.6}><b>{name}</b>{Number(value)>=.6?on:off}</span>)}</div>
     <div className="opportunity-counts" aria-label="סל האפשרויות במצב הנוכחי">{GROUPS.map(access=><div key={access} data-access={access}><b>{paths.filter(p=>p.access===access).length}</b><span>{GROUP_TITLE[access]}</span></div>)}</div>
     <p className="opportunity-instruction">בחרו מסלול כדי להשוות בין המחיר במציאות למחיר מול הרגש והזהות.</p>
     <div className="opportunity-branches">
      {GROUPS.map(access=><section key={access} className="opportunity-branch" data-access={access}>
       <h3>{GROUP_TITLE[access]}</h3>
       {paths.filter(p=>p.access===access).length===0&&<p className="opportunity-empty">אין כרגע</p>}
       {paths.filter(p=>p.access===access).map(p=><button type="button" key={p.id} aria-pressed={picked===p.id} className="opportunity-node" onClick={()=>setPicked(p.id)}>
         <span>{p.title}</span><small className="opportunity-price-external">חיצוני: {p.externalCost}</small><small className="opportunity-price-internal">פנימי: {p.internalCost}</small>
       </button>)}
      </section>)}
     </div>
     {current&&<section ref={detailRef} className="opportunity-detail" aria-live="polite">
       <h3>{current.title}</h3><span className="opportunity-status" data-access={current.access}>{ACCESS_LABEL[current.access]}</span>
       <dl><div><dt>מה זה עשוי לתת?</dt><dd>{current.gain}</dd></div>
       <div className="opportunity-price-grid">
         <div className="opportunity-price-card external"><dt>מחיר חיצוני · {current.externalCost}</dt><dd>{current.externalPrice}</dd></div>
         <div className="opportunity-price-card internal"><dt>מחיר פנימי · {current.internalCost}</dt><dd>{current.internalPrice}</dd>{current.internalCost!==current.internalBase&&<p className="opportunity-cost-change">בהמחשה זו, כשהפירוש מתגמש, המחיר הפנימי עשוי לרדת מ{current.internalBase} ל{current.internalCost}.</p>}</div>
       </div>
       <div className="opportunity-identity"><dt>מחיר מול הזהות — ״זה מי שאני״</dt><dd><small>מה האדם עשוי לחשוש לאבד או לסכן?</small><blockquote>״{current.identity}״</blockquote></dd><dt>אם הגדרת הזהות מתרחבת</dt><dd>{current.alternative}</dd></div>
       <div><dt>מה צריך לבדוק?</dt><dd>{current.condition}</dd></div><div><dt>מה משנה את הנגישות?</dt><dd>{GATE_REASON[current.gate]}</dd></div></dl>
     </section>}
     <p className="opportunity-note">גם המתנה או האשמה עלולות לגבות מחיר פנימי וחיצוני. צעד קל מבחוץ יכול להיות קשה מאוד מול הזהות. המחירים והאמונות הם השערות להמחשה של דמות בדיונית, לא מדידה או אבחון; יוזמה ושינוי פירוש אינם מבטיחים תוצאה.</p>
     <button type="button" className="opportunity-back" onClick={()=>setOpen(false)}>חזרה לתרגול</button>
    </div>
  </div>,document.body)}
 </>;
}
