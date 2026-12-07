import test from 'node:test';
import assert from 'node:assert/strict';
import {sadaqahCalendar,sadaqahSchedules} from '../src/sadaqah-schedules.js';

test('all five schedules export their recurrence and the next eligible local start',()=>{
 const now=new Date(2026,11,7,10);
 const starts=['20261208','20261208','20261211','20270101','20261210'];
 for(const [index,schedule] of sadaqahSchedules.entries()){
  const calendar=sadaqahCalendar(schedule,{now,uid:'test',summary:'Sadaqah, reminder',description:'Use the giving page'});
  assert.ok(calendar.includes('DTSTART:'+starts[index]+'T090000\r\n'));
  assert.ok(calendar.includes('RRULE:'+schedule.rule+'\r\n'));
  assert.ok(calendar.includes('SUMMARY:Sadaqah\\, reminder'));
  assert.ok(calendar.includes('URL:https://somalicharity1.org/deeq'));
 }
});

test('exports the chosen local date and time and rejects dates outside the selected schedule',()=>{
 const now=new Date(2026,11,7,10);
 const friday=sadaqahSchedules.find(schedule=>schedule.id==='friday');
 const event={now,uid:'test',summary:'Sadaqah',description:'Reminder'};
 const calendar=sadaqahCalendar(friday,{...event,start:new Date(2026,11,18,15,30)});
 assert.match(calendar,/DTSTART:20261218T153000/);
 assert.throws(()=>sadaqahCalendar(friday,{...event,start:new Date(2026,11,17,15,30)}),RangeError);
});
