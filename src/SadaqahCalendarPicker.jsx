import React from 'react';
import {useLanguage} from './Language.jsx';
import {canStartSadaqah,localDateKey} from './sadaqah-schedules.js';

export function SadaqahCalendarPicker({schedule,month,setMonth,date,setDate,time,setTime,start}){
 const {locale,t}=useLanguage();
 const year=month.getFullYear();
 const monthIndex=month.getMonth();
 const first=new Date(year,monthIndex,1);
 const dayCount=new Date(year,monthIndex+1,0).getDate();
 const today=new Date();
 const monthHeading=month.toLocaleDateString(locale,{month:'long',year:'numeric'});
 const weekday=new window.Intl.DateTimeFormat(locale,{weekday:'short'});
 const fullDate=new window.Intl.DateTimeFormat(locale,{dateStyle:'full'});
 const go=direction=>setMonth(new Date(year,monthIndex+direction,1));
 return <div className="sadaqah-calendar-picker">
  <div className="sadaqah-month">
   <button type="button" aria-label={t('Bishii hore')} disabled={year===today.getFullYear()&&monthIndex===today.getMonth()} onClick={()=>go(-1)}>{locale==='ar'?'›':'‹'}</button>
   <strong aria-live="polite">{monthHeading}</strong>
   <button type="button" aria-label={t('Bisha xigta')} onClick={()=>go(1)}>{locale==='ar'?'‹':'›'}</button>
  </div>
  <div className="sadaqah-days" role="group" aria-label={t('Dooro taariikhda bilowga')}>
   {Array.from({length:7},(_,index)=><span className="sadaqah-weekday" key={'w'+index}>{weekday.format(new Date(2026,11,6+index))}</span>)}
   {Array.from({length:first.getDay()},(_,index)=><span key={'b'+index} aria-hidden="true"/>)}
   {Array.from({length:dayCount},(_,index)=>{
    const day=new Date(year,monthIndex,index+1,23,59);
    const value=localDateKey(day);
    return <button type="button" key={value} aria-label={fullDate.format(day)} aria-pressed={value===date}
     disabled={!canStartSadaqah(schedule,day)} onClick={()=>setDate(value)}>{day.toLocaleString(locale,{day:'numeric'})}</button>;
   })}
  </div>
  <label className="sadaqah-time">{t('Waqtiga xusuusinta')} <input type="time" value={time} onChange={event=>setTime(event.target.value)} required/></label>
  <p className="sadaqah-next" aria-live="polite">{start&&canStartSadaqah(schedule,start)?t('Xusuusinta ugu horreysa')+' · '+start.toLocaleString(locale,{dateStyle:'medium',timeStyle:'short'}):t('Dooro taariikh iyo waqti mustaqbalka ah.')}</p>
 </div>;
}
