import React,{useEffect,useRef,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {scoRequest} from './sco-api.js';
import {localDateKey,mogadishuDateKey,sadaqahSchedules} from './sadaqah-schedules.js';
import {SadaqahCalendarPicker} from './SadaqahCalendarPicker.jsx';

function CalendarIcon({mark}){
 return <span className="periodic-calendar" aria-hidden="true">
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
   <rect x="4" y="6" width="24" height="22" rx="4"/><path d="M4 13h24M10 3v7M22 3v7"/>
  </svg>
  <span>{mark}</span>
 </span>;
}

export function PeriodicSadaqah({onProgramDonate,initialSchedule}){
 const {t,locale}=useLanguage();
 const words={
  en:['Choose a schedule and receive email reminders. You send each donation yourself.','Choose your first reminder date. Emails are sent in the morning, Mogadishu time.','Email address','Email me reminders','Sending…','Check your inbox for a confirmation link. Your reminders start after you confirm.','We couldn’t request your reminder. Please try again later.'],
  so:['Dooro jadwal si aad iimayl ugu hesho xusuusin. Adiga ayaa diraya deeq kasta.','Dooro taariikhda bilowga. Iimayllada waxaa la diraa subaxdii, waqtiga Muqdisho.','Cinwaanka iimaylka','Iimayl iigu soo dir xusuusin','Waa la dirayaa…','Ka eeg iimaylkaaga xiriirka xaqiijinta. Xusuusintu waxay bilaabmaysaa markaad xaqiijiso.','Codsiga lama dhammaystirin. Fadlan mar kale isku day.'],
  ar:['اختر جدولاً لتصلك التذكيرات بالبريد الإلكتروني. ترسل كل تبرع بنفسك.','اختر تاريخ أول تذكير. تُرسل الرسائل صباحاً بتوقيت مقديشو.','البريد الإلكتروني','أرسل لي تذكيرات','جارٍ الإرسال…','تحقق من بريدك للعثور على رابط التأكيد. تبدأ التذكيرات بعد التأكيد.','تعذر طلب التذكير. يرجى المحاولة لاحقاً.']
 }[locale];
 const availabilityCopy={
  en:'Email reminders are temporarily unavailable. You can still choose a date and donate manually.',
  so:'Adeegga xusuusinta iimaylka si ku-meel-gaar ah uma shaqaynayo. Weli waad dooran kartaa taariikh oo deeqda gacanta ku bixin kartaa.',
  ar:'تذكيرات البريد الإلكتروني غير متاحة مؤقتاً. يمكنك اختيار التاريخ والتبرع يدوياً.'
 }[locale];
 const [remindersReady,setRemindersReady]=useState(null);
 const [schedule,setSchedule]=useState(null);
 const [month,setMonth]=useState(null);
 const [date,setDate]=useState('');
 const [email,setEmail]=useState('');
 const [status,setStatus]=useState('');
 const dialog=useRef(null);
 const requestVersion=useRef(0);
 useEffect(()=>{let active=true;window.fetch('/api/sco',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(active)setRemindersReady(data?.sadaqahReminders===true);}).catch(()=>{if(active)setRemindersReady(false);});return()=>{active=false;};},[]);
 useEffect(()=>{
  const choice=sadaqahSchedules.find(item=>item.id===initialSchedule);
  if(choice&&!dialog.current.open)open(choice);
 },[initialSchedule]);
 function open(choice){
  requestVersion.current++;
  const next=new Date(mogadishuDateKey()+'T12:00:00');
  do { next.setDate(next.getDate()+1); }
  while (choice.days&&!choice.days.includes(next.getDay()));
  setSchedule(choice);
  setMonth(next);
  setDate(localDateKey(next));
  setStatus('');
  dialog.current.showModal();
 }
 async function requestReminder(event){
  event.preventDefault();
  if(!remindersReady||!schedule)return;
  const version=requestVersion.current;
  setStatus('sending');
  try {
   await scoRequest('request-sadaqah-reminder',{email,date,schedule:schedule.id,language:locale});
   if(version===requestVersion.current)setStatus('sent');
  } catch {
   if(version===requestVersion.current)setStatus('error');
  }
 }
 return <section id="periodic-sadaqah" className="portal-periodic" aria-labelledby="portal-periodic-title">
  <h2 id="portal-periodic-title"><CalendarIcon mark="♡"/>{t('Sadqo joogto ah')}</h2>
  <div className="periodic-intro">
   <blockquote>{t('Nebigu ﷺ wuxuu sheegay in camalka Alle ugu jecel yahay kan joogtada ah, xitaa haddii uu yar yahay.')}</blockquote>
   <p>{remindersReady!==false?words[0]:availabilityCopy}</p>
  </div>
  <div className="periodic-grid">
   {sadaqahSchedules.map(choice=><button type="button" key={choice.id} aria-haspopup="dialog" onClick={()=>open(choice)}>
    <CalendarIcon mark={choice.mark}/><strong>{t(choice.label)}</strong><span className="periodic-arrow" aria-hidden="true">→</span>
   </button>)}
  </div>
  <dialog className="periodic-dialog" ref={dialog} aria-labelledby="periodic-dialog-title">
   <h2 id="periodic-dialog-title">{schedule&&t(schedule.label)}</h2>
   <button type="button" className="immediate-close" aria-label={t('Xir')} onClick={()=>dialog.current.close()}>×</button>
   <p>{remindersReady!==false?words[1]:availabilityCopy}</p>
   <form onSubmit={requestReminder}>
   {schedule&&month&&<SadaqahCalendarPicker schedule={schedule} month={month} setMonth={setMonth}
    date={date} setDate={setDate}/>}
   {remindersReady&&<label className="sadaqah-email">{words[2]} <input type="email" maxLength={254} autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)}/></label>}
   <div className="portal-actions">
    {remindersReady&&<button type="submit" className="primary" disabled={status==='sending'||status==='sent'}>{status==='sending'?words[4]:words[3]}</button>}
    <button type="button" onClick={()=>{dialog.current.close();onProgramDonate('Where most needed');}}>{t('Hadda sadaqa bixi')}</button>
   </div>
   {(status==='sent'||status==='error')&&<p role="status">{words[status==='sent'?5:6]}</p>}
   </form>
  </dialog>
 </section>;
}
