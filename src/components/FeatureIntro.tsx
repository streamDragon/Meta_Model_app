import { useEffect, useState } from 'react';
import { INTRO_FILMS } from '../data/introFilms';
import './feature-intro.css';

const DURATION=12000, BEAT=4000;
const seen=(id:string)=>{try{return localStorage.getItem('meta-intro-v1:'+id)==='1'}catch{return false}};
const reduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const markSeen=(id:string)=>{try{localStorage.setItem('meta-intro-v1:'+id,'1')}catch{/* optional storage */}};

export function FeatureIntro({featureId}:{featureId:string}) {
 const script=INTRO_FILMS[featureId];
 const [expanded,setExpanded]=useState(()=>!seen(featureId));
 const [playing,setPlaying]=useState(()=>!seen(featureId)&&!reduced());
 const [time,setTime]=useState(0);
 useEffect(()=>{
   if(!expanded||!playing||!script)return;
   const timer=window.setInterval(()=>setTime(t=>Math.min(DURATION,t+200)),200);
   return()=>window.clearInterval(timer);
 },[expanded,playing,script]);
 useEffect(()=>{if(time>=DURATION){setPlaying(false);markSeen(featureId)}},[time,featureId]);
 if(!script)return null;
 const index=Math.min(2,Math.floor(time/BEAT));
 const frame=script.beats[index];
 const dismiss=()=>{markSeen(featureId);setPlaying(false);setExpanded(false)};
 const replay=()=>{setTime(0);setExpanded(true);setPlaying(!reduced())};
 const next=()=>{setTime(Math.min(DURATION,(index+1)*BEAT));setPlaying(false)};
 if(!expanded)return <button className="intro-replay" type="button" onClick={replay}><span aria-hidden="true">▶</span> פתיח קצר: איך זה עובד <small>12 שנ׳</small></button>;
 return <section className="intro-film" dir="rtl" aria-label="פתיח מונפש קצר">
   <div className="intro-film-head"><strong><span aria-hidden="true">▶</span> איך זה עובד?</strong><button type="button" onClick={dismiss}>{time>=DURATION?'סגירה':'דלג'}</button></div>
   <div className="intro-film-stage" data-phase={index}>
     <div className="intro-film-art" data-photo={!!frame.image} key={featureId+'-'+index} aria-hidden="true">
       {frame.image?<img src={frame.image} alt="" />:<><div className="intro-orbit one"/><div className="intro-orbit two"/><span className="intro-symbol">{frame.visual}</span><div className="intro-branches"><i/><i/><i/></div></>}
     </div>
     <div className="intro-film-copy" key={'copy-'+index} aria-live="polite"><span>{['המצב','הבירור / השינוי','האפשרות'][index]}</span><strong>{frame.headline}</strong><p>{frame.caption}</p></div>
   </div>
   <div className="intro-timeline" role="group" aria-label="שלבי הסרט">{script.beats.map((beat,i)=><button key={i} type="button" onClick={()=>{setTime(i*BEAT);setPlaying(false)}} aria-current={i===index?'step':undefined} aria-label={beat.headline}><span style={{width:`${Math.max(0,Math.min(100,(time-i*BEAT)/BEAT*100))}%`}}/></button>)}</div>
   <div className="intro-film-controls">
    <button type="button" onClick={()=>{if(time>=DURATION)setTime(0);setPlaying(p=>!p)}} aria-label={time>=DURATION?'נגן פתיח שוב':playing?'השהה פתיח':'נגן פתיח'}>{time>=DURATION?'↻ שוב':playing?'Ⅱ השהה':'▶ נגן'}</button>
    {time<DURATION&&<button type="button" onClick={next}>הבא ›</button>}
    <button type="button" className="intro-dismiss" onClick={dismiss}>להמשיך לתוכן ←</button>
   </div>
 </section>;
}
