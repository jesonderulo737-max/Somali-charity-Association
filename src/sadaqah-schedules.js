export const sadaqahSchedules=[
 {id:'daily',label:'Sadaqo maalinle ah',rule:'FREQ=DAILY',mark:'24'},
 {id:'weekly',label:'Toddobaad kasta',rule:'FREQ=WEEKLY',mark:'7'},
 {id:'friday',label:'Jimce kasta',rule:'FREQ=WEEKLY;BYDAY=FR',days:[5],mark:'FRI'},
 {id:'monthly',label:'Bil kasta',rule:'FREQ=MONTHLY',mark:'30',dayOfMonth:1},
 {id:'monday-thursday',label:'Isniin iyo Khamiis kasta',rule:'FREQ=WEEKLY;BYDAY=MO,TH',days:[1,4],mark:'✓'}
];

export function nextSadaqahDate(schedule,now=new Date()){
 const first=new Date(now);
 first.setHours(9,0,0,0);
 if(first<=now)first.setDate(first.getDate()+1);
 if(schedule.dayOfMonth&&first.getDate()!==schedule.dayOfMonth){
  first.setMonth(first.getMonth()+1,schedule.dayOfMonth);
 }
 while(schedule.days&&!schedule.days.includes(first.getDay()))first.setDate(first.getDate()+1);
 return first;
}

export function localDateKey(date){
 const pad=value=>String(value).padStart(2,'0');
 return [date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-');
}

export function canStartSadaqah(schedule,date,now=new Date()){
 return date>now&&(!schedule.days||schedule.days.includes(date.getDay()));
}

export function sadaqahCalendar(schedule,{now=new Date(),start=nextSadaqahDate(schedule,now),uid,summary,description}){
 if(!canStartSadaqah(schedule,start,now))throw new RangeError('Invalid Sadaqah start date');
 const localDate=localDateKey(start).replace(/-/g,'');
 const time=String(start.getHours()).padStart(2,'0')+String(start.getMinutes()).padStart(2,'0')+'00';
 const escape=value=>value.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
 return [
  'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Somali Charity Organization//Sadaqah reminder//EN',
  'BEGIN:VEVENT','UID:'+uid+'@somalicharity1.org',
  'DTSTAMP:'+now.toISOString().replace(/[-:]|\.\d+/g,''),
  'DTSTART:'+localDate+'T'+time,'DURATION:PT15M','RRULE:'+schedule.rule,
  'SUMMARY:'+escape(summary),'DESCRIPTION:'+escape(description),
  'URL:https://somalicharity1.org/deeq','TRANSP:TRANSPARENT',
  'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+escape(summary),'END:VALARM',
  'END:VEVENT','END:VCALENDAR',''
 ].join('\r\n');
}
