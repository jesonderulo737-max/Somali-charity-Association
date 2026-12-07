import React,{useRef,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {sadaqahCalendar,sadaqahSchedules} from './sadaqah-schedules.js';

function CalendarIcon({mark}){
 return <span className="periodic-calendar" aria-hidden="true">
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
   <rect x="4" y="6" width="24" height="22" rx="4"/><path d="M4 13h24M10 3v7M22 3v7"/>
  </svg>
  <span>{mark}</span>
 </span>;
}

export function PeriodicSadaqah({onProgramDonate}){
 const {t}=useLanguage();
 const [schedule,setSchedule]=useState(null);
 const dialog=useRef(null);
 function open(choice){
  setSchedule(choice);
  dialog.current.showModal();
 }
 function download(){
  const label=t(schedule.label);
  const contents=sadaqahCalendar(schedule,{
   uid:window.crypto.randomUUID(),
   summary:t('Sadqo joogto ah')+' · '+label,
   description:t('Fur bogga deeqaha SCO si aad adigu u dirto deeqdaada.')
  });
  const url=window.URL.createObjectURL(new window.Blob([contents],{type:'text/calendar;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='sco-sadaqah-'+schedule.id+'.ics';
  link.click();
  window.setTimeout(()=>window.URL.revokeObjectURL(url),1000);
 }
 return <section className="portal-periodic" aria-labelledby="portal-periodic-title">
  <h2 id="portal-periodic-title"><CalendarIcon mark="♡"/>{t('Sadqo joogto ah')}</h2>
  <div className="periodic-intro">
   <blockquote>{t('Nebigu ﷺ wuxuu sheegay in camalka Alle ugu jecel yahay kan joogtada ah, xitaa haddii uu yar yahay.')}</blockquote>
   <p>{t('Dooro jadwal oo ku dar xusuusin jadwalkaaga. Adiga ayaa diraya deeq kasta.')}</p>
  </div>
  <div className="periodic-grid">
   {sadaqahSchedules.map(choice=><button type="button" key={choice.id} aria-haspopup="dialog" onClick={()=>open(choice)}>
    <CalendarIcon mark={choice.mark}/><strong>{t(choice.label)}</strong><span className="periodic-arrow" aria-hidden="true">→</span>
   </button>)}
  </div>
  <dialog className="periodic-dialog" ref={dialog} aria-labelledby="periodic-dialog-title">
   <h2 id="periodic-dialog-title">{schedule&&t(schedule.label)}</h2>
   <button type="button" className="immediate-close" aria-label={t('Xir')} onClick={()=>dialog.current.close()}>×</button>
   <p>{t('Xusuusinta waxaa lagu dejiyaa 9:00 subaxnimo waqtiga deegaankaaga. Adiga ayaa diraya deeq kasta.')}</p>
   <div className="portal-actions">
    <button type="button" className="primary" onClick={download}>{t('Soo dejiso xusuusinta')}</button>
    <button type="button" onClick={()=>{dialog.current.close();onProgramDonate('Where most needed');}}>{t('Hadda sadaqa bixi')}</button>
   </div>
  </dialog>
 </section>;
}
