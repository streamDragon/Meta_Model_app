import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ACCESS_LABEL, explore, stories, initialLens, moods, values, mapFor, type Access, type MapState } from './possibilities';
import './opportunity-map.css';

const GROUP_TITLE:Record<Access,string>={available:'נגיש',effort:'במאמץ',conditional:'מותנה'};
export function OpportunityMap({caseId,state,compact=false}:{caseId:string;state:MapState;compact?:boolean}) {
 const [open,setOpen]=useState(false),[picked,setPicked]=useState<string|null>(null);
 const trigger=useRef<HTMLButtonElement>(null),close=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),detailRef=useRef<HTMLElement>(null);
 const titleId=useId();
 const [lens,setLens]=useState(initialLens);
 const {scenario}=mapFor(caseId,state);
 const paths=explore(caseId,state,lens),story=stories[caseId];
 const update=(change:Partial<typeof initialLens>)=>{setLens({...lens,...change});setPicked(null)};
 const feeling=lens.mood>=0?lens.mood:lens.frame===1?0:lens.frame===2?3:state.flexibility>.6?4:2;
 const changed=paths.filter(p=>p.was!==p.access);
 const buttons=(key:'frame'|'mood'|'value'|'inner'|'outer',labels:string[],offset=0)=>labels.map((label,i)=><button type="button" key={label} aria-pressed={lens[key]===i+offset} onClick={()=>update({[key]:lens[key]===i+offset&&['mood','value'].includes(key)?-1:i+offset})}>{label}</button>);
 const count=paths.filter(p=>p.access==='available').length;
 const current=paths.find(p=>p.id===picked);
 useEffect(()=>{setPicked(null);setLens(initialLens)},[caseId]);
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
    <div className="opportunity-sheet atlas" ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} dir="rtl" onClick={e=>e.stopPropagation()}>
     <header className="opportunity-head"><div><h2 id={titleId}>מפת מרחב האפשרויות</h2><p>{scenario.title}</p></div><button ref={close} type="button" onClick={()=>setOpen(false)} aria-label="סגירת מפת האפשרויות">✕</button></header>
     <div className="sky">
       <div className="chips frames">{buttons('frame',['מהתרגיל','הכללה','תיאור ממוקד'])}</div>
       <h3>״{lens.frame?story[lens.frame-1]:state.context}״</h3>
       <div className="pulse">{lens.mood<0?'רגש אפשרי':'בחרתי'} · {moods[feeling]} ← {['מתחשק לי לוותר','מתחשק לי להאשים','אני רוצה להגן על עצמי','מעניין מה עוד אפשר לברר','אפשר לנסות צעד קטן'][feeling]}</div>
       <div className="stars">{paths.map((p,i)=><button type="button" key={p.id} data-access={p.access} aria-pressed={picked===p.id} onClick={()=>setPicked(p.id)}>
       <small>{['הימנעות','האשמה','בירור','יוזמה','תמיכה','שינוי משותף'][i]} · {p.access==='available'?'נגיש':p.access==='effort'?'במאמץ':'מותנה'}</small>
       <b>{p.title}</b><small>פנימי {p.internalCost} · חיצוני {p.externalCost}</small></button>)}</div>
       <div className="delta" aria-live="polite">{changed.length?changed.map(p=><div key={p.id}>{p.title} — {GROUP_TITLE[p.was]} ← {GROUP_TITLE[p.access]}</div>):'לחיצה על אפשרות מגלה מה בשליטתי ומה המחיר שלה'}</div>
     </div>
     {current&&<section ref={detailRef} className="opportunity-detail" aria-live="polite">
       <h3>{current.title}</h3><span className="opportunity-status" data-access={current.access}>{ACCESS_LABEL[current.access]}</span>
       <p className="nextMove"><b>מה בידיים שלי?</b> {current.id==='big'?'להציע ולברר. ההחלטה תלויה גם באחרים.':current.id==='support'?story[4]:current.id==='step'?story[3]:current.id==='clarify'?'לשאול מה בדיוק קרה ומה הסקתי מזה.':current.condition}</p><dl><div><dt>מה זה עשוי לתת?</dt><dd>{current.gain}</dd></div>
       <div className="opportunity-price-grid">
         <div className="opportunity-price-card external"><dt>מחיר חיצוני · {current.externalCost}</dt><dd>{current.externalPrice}</dd></div>
         <div className="opportunity-price-card internal"><dt>מחיר פנימי · {current.internalCost}</dt><dd>{current.internalPrice}</dd>{current.internalCost!==current.internalBase&&<p className="opportunity-cost-change">בהמחשה זו, כשהפירוש מתגמש, המחיר הפנימי עשוי לרדת מ{current.internalBase} ל{current.internalCost}.</p>}</div>
       </div>
       <div className="opportunity-identity"><dt>מחיר מול הזהות — ״זה מי שאני״</dt><dd><small>מה האדם עשוי לחשוש לאבד או לסכן?</small><blockquote>״{current.identity}״</blockquote></dd><dt>אם הגדרת הזהות מתרחבת</dt><dd>{current.alternative}</dd></div>
       <div><dt>מה צריך לבדוק?</dt><dd>{current.condition}</dd></div><div><dt>מה משנה את הנגישות?</dt><dd>{current.reason}</dd></div></dl>
     </section>}
     <div className="lab">
      <button type="button" className="reset" onClick={()=>update(initialLens)}>איפוס</button><h3>איפה זה פוגש אותי?</h3>
      <p>שנו דבר אחד ובדקו אילו אפשרויות זזות במפה.</p>
      <b>מה אני מרגיש?</b><div className="chips">{buttons('mood',moods)}</div>
      <b>מה חשוב לי עכשיו?</b><div className="chips">{buttons('value',values)}</div>
      <b>מה עומד לרשותי?</b><div className="chips">{(['tool','person','time'] as const).map((k,i)=><button type="button" key={k} aria-pressed={lens[k]} onClick={()=>update({[k]:!lens[k]})}>{[story[2],'אדם פנוי לעזור','זמן לניסיון'][i]}</button>)}</div>
      <b>איזה מחיר אני מוכן לשלם?</b>{(['inner','outer'] as const).map(k=><div className="chips" key={k}>{k==='inner'?'פנימי':'חיצוני'}{buttons(k,['קטן בלבד','פתוח לבדיקה','גם משמעותי'],-1)}</div>)}
      <div aria-live="polite"><strong>{count} מתוך 6 נגישות כרגע</strong>{changed.map(p=><p key={p.id}>{p.title} · {ACCESS_LABEL[p.access]} — {p.reason}</p>)}</div>
     </div>
     <p className="opportunity-note">גם המתנה או האשמה עלולות לגבות מחיר פנימי וחיצוני. צעד קל מבחוץ יכול להיות קשה מאוד מול הזהות. המחירים והאמונות הם השערות להמחשה של דמות בדיונית, לא מדידה או אבחון; יוזמה ושינוי פירוש אינם מבטיחים תוצאה.</p>
     <button type="button" className="opportunity-back" onClick={()=>setOpen(false)}>חזרה לתרגול</button>
    </div>
  </div>,document.body)}
 </>;
}
