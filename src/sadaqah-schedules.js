const mogadishuCalendar=new Intl.DateTimeFormat('sv-SE',{dateStyle:'short',timeZone:'Africa/Mogadishu'});
export const mogadishuDateKey=(now=new Date())=>mogadishuCalendar.format(now);

export const sadaqahSchedules=[
 {id:'daily',label:'Sadaqo maalinle ah',mark:'24'},
 {id:'weekly',label:'Toddobaad kasta',mark:'7'},
 {id:'friday',label:'Jimce kasta',days:[5],mark:'FRI'},
 {id:'monthly',label:'Bil kasta',mark:'30'},
 {id:'monday-thursday',label:'Isniin iyo Khamiis kasta',days:[1,4],mark:'✓'}
];

export function localDateKey(date){
 const pad=value=>String(value).padStart(2,'0');
 return [date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-');
}
