import { useState } from 'react';
import { mapFor, type Access, type MapState } from '../possibilities/possibilities';

const status:Record<Access,string>={available:'נגיש',effort:'דורש מאמץ',conditional:'תלוי בתנאי'};
const routes=['הימנעות','האשמה','בירור','יוזמה','תמיכה','שינוי משותף'];
const accessKeys=['available','effort','conditional'] as const;
const accessLabels=['נגישות','במאמץ','מותנות'];

export function IdentityComparison({caseId,before,after,precise}:{caseId:string;before:MapState;after:MapState;precise:boolean}){
 const [selected,setSelected]=useState('step');
 const [plan,setPlan]=useState('');
 const a=mapFor(caseId,before),b=mapFor(caseId,after);
 const left=a.paths.find(p=>p.id===selected)??a.paths[3];
 const right=b.paths.find(p=>p.id===selected)??b.paths[3];
 const current=precise?right:left;
 const currentTitle=precise?'תיאור האירוע':'הגדרת הזהות';
 const count=(paths:typeof a.paths,key:Access)=>paths.filter(p=>p.access===key).length;
 const changed=b.paths.filter((p,i)=>p.access!==a.paths[i].access).length;
 return <section className="identity-atlas" aria-label="השוואת מרחב האפשרויות">
   <header className="atlas-header"><h3>אותה מציאות. שתי מפות.</h3><p>{a.scenario.reality}</p></header>
   <div className="atlas-worlds">
     {[{label:'מתוך הגדרת הזהות',paths:a.paths,active:!precise},{label:'מתוך תיאור האירוע',paths:b.paths,active:precise}].map((world,i)=><div key={world.label} className={'atlas-world '+(i?'expanded':'narrow')} data-active={world.active}>
       <strong>{world.label}</strong><div className="atlas-count"><b>{count(world.paths,'available')}</b><span>מתוך {world.paths.length} נתיבים נגישים</span></div>
       <div className="atlas-segments" aria-hidden="true">{world.paths.map(p=><i key={p.id} data-access={p.access}/>)}</div>
       <div className="atlas-summary">{accessKeys.map((k,j)=><span key={k}><i data-access={k}/>{count(world.paths,k)} {accessLabels[j]}</span>)}</div>
     </div>)}
   </div>
   <p className="atlas-delta" role="status">{changed?changed+' נתיבים קיבלו נגישות שונה בעקבות שינוי הייצוג.':'במקרה הזה הנגישות נשארת זהה.'} התנאים החיצוניים נשארים קבועים.</p>
   <div className="atlas-paths"><div className="atlas-path-header"><span>הנתיב</span><span>לפני</span><span>אחרי</span></div>
   {a.paths.map((p,i)=><button type="button" key={p.id} className="atlas-route" aria-pressed={selected===p.id} onClick={()=>{setSelected(p.id);setPlan('')}}><span className="atlas-route-name"><small>{routes[i]}</small><b>{p.title}</b></span><span className="atlas-status" data-access={p.access}>{status[p.access]}</span><span className="atlas-status" data-access={b.paths[i].access}>{status[b.paths[i].access]}</span></button>)}
   </div>
   <article className="atlas-detail" aria-live="polite"><h3>{current.title}</h3><p className="atlas-gain"><strong>מה אני עשוי להרוויח?</strong> {current.gain}</p>
     <div className="atlas-prices">
       <div className="atlas-price external"><small>מחיר חיצוני · נשאר קבוע</small><strong>{current.externalCost}</strong><p>{current.externalPrice}</p></div>
       <div className="atlas-price internal"><small>מחיר פנימי · לפני / אחרי</small><strong>לפני: {left.internalCost} · אחרי: {right.internalCost}</strong><p>{current.internalPrice}</p></div>
     </div>
     <div className="atlas-self"><strong>מול הזהות שלי</strong><blockquote>״{current.identity}״</blockquote><p><strong>אפשרות להרחבה:</strong> {current.alternative}</p></div>
     <div className="atlas-control"><strong>מה עדיין צריך לבדוק במציאות?</strong><p>{current.condition}</p><strong>איפה יש לי השפעה כרגע?</strong><p>{current.id==='big'?'אפשר לברר או להציע שינוי; ההחלטה והתוצאה אינן בשליטתי בלבד.':current.access==='conditional'?'אפשר לברר מה חסר כדי שהנתיב יהיה אפשרי, בלי להתחייב לפעולה.':current.access==='effort'?'אפשר לבחור צעד ראשוני, לבדוק מה צריך ולשקול את המחיר.':'אפשר לבחור בנתיב או לא לבחור בו, אחרי ששוקלים את המחיר והתועלת.'}</p></div>
     <label className="advanced-field">מה אני מוכן או מוכנה לנסות בפועל?<textarea value={plan} onChange={e=>setPlan(e.target.value)} placeholder="צעד אחד קטן, זמן או שאלה לבדיקה…"/></label>
     {plan.trim()&&<p className="atlas-plan">הצעד שלי מתוך {currentTitle}: {plan}</p>}
   </article>
   <small className="atlas-caveat">התרגיל מציג השערה לימודית על דמות בדיונית. נגישות אינה הבטחה להצלחה, והדירוג אינו מדידה פסיכולוגית. לא כל אפשרות נגישה היא בהכרח רצויה.</small>
 </section>;
}
