import {randomUUID} from 'node:crypto';
import {audit,one,rows,sql,write} from './fundraising-db.js';
import {sendReminderSmtp} from './reminder-smtp.js';
import {renderEmail} from './email-templates.js';

export const enqueue = (db, {id=randomUUID(),key,kind,channel='transactional',priority=10,email,language='en',subscriberId=null,campaignId=null,payload={},at=Date.now()}) => db.execute(sql(
  'INSERT INTO email_jobs (id,dedupe_key,kind,channel,priority,recipient,subscriber_id,campaign_id,language,payload,scheduled_at,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(dedupe_key) DO NOTHING',
  id,key,kind,channel,priority,email,subscriberId,campaignId,language,JSON.stringify(payload),at,Date.now()
));

const brevoDay = time => new Intl.DateTimeFormat('en-CA',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).format(time);
export async function brevo(config, path, options={}) {
  const response=await fetch('https://api.brevo.com/v3'+path,{
    method:options.method||'GET',headers:{'api-key':config.key,Accept:'application/json',...(options.data?{'Content-Type':'application/json'}:{})},
    body:options.data?JSON.stringify(options.data):undefined,signal:AbortSignal.timeout(9000),
  });
  return {status:response.status,ok:response.ok,data:response.ok&&response.status!==204?await response.json():null};
}

async function claim(db, config, filterId) {
  const now=Date.now();
  return write(db,async tx=>{
    const job=await one(tx,sql(
      "SELECT * FROM email_jobs WHERE status='pending' AND scheduled_at<=? AND (? IS NULL OR id=?) AND (?=0 OR kind IN ('sadaqah_confirm','sadaqah_reminder')) AND NOT EXISTS (SELECT 1 FROM email_jobs other WHERE other.recipient=email_jobs.recipient AND other.channel='sync' AND email_jobs.channel='sync' AND other.status='sending' AND other.lease_until>?) ORDER BY priority,scheduled_at,id LIMIT 1",
      now,filterId??null,filterId??null,Number(Boolean(config.sadaqahOnly)),now));
    if(!job)return null;
    const sub=job.subscriber_id ? await one(tx,sql('SELECT status,language FROM subscribers WHERE id=?',job.subscriber_id)) : null;
    const suppressed=await one(tx,sql('SELECT reason,created_at FROM email_suppression WHERE email=?',job.recipient));
    const payload=JSON.parse(job.payload);
    const sponsor=payload.sponsorshipId ? await one(tx,sql("SELECT s.status,s.reminder_consent FROM sponsorships s JOIN donors d ON d.id=s.donor_id WHERE s.id=? AND d.email=?",payload.sponsorshipId,job.recipient)) : null;
    const paid=payload.sponsorshipId ? await one(tx,sql("SELECT 1 FROM sponsorships s JOIN sponsorship_payments p ON p.sponsorship_id=s.id JOIN donations d ON d.id=p.donation_id WHERE s.id=? AND p.period=? AND d.status='verified' GROUP BY s.id HAVING SUM(d.amount_minor)>=s.amount_minor",payload.sponsorshipId,payload.period)) : null;
    const activeReminder=payload.sadaqahReminderId && await one(tx,sql(
      "SELECT 1 FROM sadaqah_email_reminders WHERE id=? AND email=? AND status='active' AND expires_at-86400000 > ?",payload.sadaqahReminderId,job.recipient,suppressed?.created_at??0));
    const hasTopic=job.channel==='marketing'&&job.subscriber_id
      ? await one(tx,sql('SELECT 1 FROM subscription_preferences WHERE subscriber_id=? AND topic=?',job.subscriber_id,payload.topic))
      : null;
    const canSend=job.kind.startsWith('sadaqah_')?(config.canSendReminder??config.canSend):config.canSend;
    if((payload.sadaqahReminderId&&!activeReminder)||(payload.expiresAt&&payload.expiresAt<=now)|| (payload.sponsorshipId&&(sponsor?.status!=='active'||!sponsor.reminder_consent||paid)) || (job.kind==='welcome'&&sub?.status!=='confirmed') || !canSend(job.recipient)||(job.channel!=='sync'&&suppressed&&suppressed.reason!=='unsubscribed')||
       (job.channel==='marketing'&&(!sub||sub.status!=='confirmed'||sub.language!==job.language||!hasTopic||suppressed))){
      await tx.execute(sql("UPDATE email_jobs SET status='suppressed',failure_code='ineligible',payload='{}' WHERE id=?",job.id));
      return {skipped:true};
    }
    if(job.channel!=='sync'){
      const limit=config.dailyLimit-(job.channel==='marketing'?config.transactionalReserve:0);
      const reserved=await tx.execute(sql(
        'INSERT INTO daily_email_usage VALUES (?,1) ON CONFLICT(day) DO UPDATE SET reserved=reserved+1 WHERE reserved<? RETURNING reserved',
        brevoDay(now),limit));
      if(!reserved.rows.length)return {quota:true};
    }
    const lease=randomUUID();
    await tx.execute(sql("UPDATE email_jobs SET status='sending', attempts=attempts+1,lease_id=?,lease_until=? WHERE id=?",lease,now+120000,job.id));
    return {...job,lease,attempts:Number(job.attempts)+1};
  });
}

async function syncContact(db, config, job, request) {
  const sub=await one(db,sql('SELECT * FROM subscribers WHERE id=?',job.subscriber_id));
  if(!sub)return {ok:true,status:204};
  const topics=await rows(db,sql('SELECT topic FROM subscription_preferences WHERE subscriber_id=?',sub.id));
  const approved=sub.status==='confirmed' ? topics.map(({topic})=>config.lists[sub.language][topic]) : [];
  const all=Object.values(config.lists).flatMap(x=>Object.values(x));
  const unset=all.filter(x=>!approved.includes(x));
  const endpoint='/contacts/'+encodeURIComponent(sub.email);
  const existing=await request(config,endpoint);
  if(existing.status===404){
    if(!approved.length)return {ok:true,status:204};
    const created=await request(config,'/contacts',{method:'POST',data:{email:sub.email,listIds:approved,updateEnabled:true}});
    if(!created.ok)return created;
  }else if(!existing.ok)return existing;
  return request(config,endpoint,{method:'PUT',data:{listIds:approved,unlinkListIds:unset}});
}

export async function deliver(db, config, {jobId,request=brevo}={}) {
  if(!config)return {disabled:true};
  const job=await claim(db,config,jobId);
  if(!job||!job.lease)return job;
  let status='sent', provider=null, failure=null, delay=0;
  try {
    const payload=JSON.parse(job.payload);
    let result;
    if(job.channel==='sync')result=await syncContact(db,config,job,request);
    else{
      const override=await one(db,sql('SELECT title,message FROM email_template_overrides WHERE kind=? AND language=?',job.kind,job.language));
      const emailLanguage=job.kind.startsWith('sadaqah_')?payload.locale:job.language;
      const content=renderEmail(job.kind,emailLanguage,config,{...override,...payload});
      const headers={};
      if(payload.oneClickUrl){
        headers['List-Unsubscribe']='<'+payload.oneClickUrl+'>';
        headers['List-Unsubscribe-Post']='List-Unsubscribe=One-Click';
      }
      const data={
        sender:{name:'Somali Charity Organization',email:config.sender},to:[{email:job.recipient}],
        ...(config.replyTo?{replyTo:{email:config.replyTo}}:{}),...content,headers,tags:['sco',job.kind],
      };
      result=config.smtp&&job.kind.startsWith('sadaqah_')
        ? await sendReminderSmtp(config.smtp,data)
        : await request(config,'/smtp/email',{method:'POST',data});
    }
    if(!result.ok){
      failure='brevo-'+result.status;
      // A provider-side processing error can be ambiguous after submission.
      if(job.channel!=='sync'&&result.status>=500)status='uncertain';
      else if(job.attempts<4&&(result.status===429||result.status>=500)){status='pending';delay=Math.min(3600,60*2**job.attempts)*1000;}
      else status='failed';
    }else provider=result.data?.messageId?.replace(/[<>]/g,'')??null;
  }catch{
    failure='delivery-unconfirmed';
    if(job.channel==='sync'&&job.attempts<4){status='pending';delay=300000;}
    else status=job.channel==='sync'?'failed':'uncertain';
  }
  await write(db,async tx=>{
    await tx.execute(sql("UPDATE email_jobs SET status=?,provider_id=?,failure_code=?,scheduled_at=?,lease_until=NULL,lease_id=NULL,payload=CASE WHEN ? IN ('sent','uncertain') THEN '{}' ELSE payload END WHERE id=? AND lease_id=?",
      status,provider,failure,Date.now()+delay,status,job.id,job.lease));
    await tx.execute(sql('INSERT INTO email_events VALUES (?,?,?,?,?)',randomUUID(),job.id,job.recipient,status,Date.now()));
  });
  return {status,id:job.id};
}

export async function releaseStaleJobs(db, now=Date.now()) {
  await db.execute(sql("UPDATE email_jobs SET status=CASE WHEN channel='sync' AND attempts<4 THEN 'pending' WHEN channel='sync' THEN 'failed' ELSE 'uncertain' END, lease_id=NULL,lease_until=NULL,failure_code='lease-expired' WHERE status='sending' AND lease_until<?",now));
  await db.execute(sql('DELETE FROM request_limits WHERE bucket<?',now-24*3600000));
}

export async function deliveryStats(db, config) {
  const list = await rows(db,sql('SELECT status,COUNT(*) AS count FROM email_jobs WHERE channel<>? GROUP BY status','sync'));
  const used = Number((await one(db,sql('SELECT reserved FROM daily_email_usage WHERE day=?',brevoDay(Date.now()))))?.reserved??0);
  return {used,limit:config?.dailyLimit??null,remaining:config?Math.max(0,config.dailyLimit-used):null,reserved:config?.transactionalReserve??null,statuses:Object.fromEntries(list.map(r=>[r.status,Number(r.count)]))};
}

export function retryDelivery(db, actor, id) {
  return write(db,async tx=>{
    const changed=await tx.execute(sql("UPDATE email_jobs SET status='pending',scheduled_at=?,failure_code=NULL WHERE id=? AND status='failed' AND attempts<4",Date.now(),id));
    if(changed.rowsAffected)await audit(tx,actor,'retry','email_job',id);
    return !!changed.rowsAffected;
  });
}
