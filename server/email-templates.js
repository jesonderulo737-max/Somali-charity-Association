const templates = {
  welcome: ['Welcome to Somali Charity Organization','Ku soo dhowow Ururka Samafalka Soomaaliyeed',
    'Your preferences are saved. You will receive updates for the topics you selected.','Waxaan kaydinnay doorashadaada. Waxaad heli doontaa wararka mawduucyada aad dooratay.'],
  confirm: ['Confirm your SCO email preferences','Xaqiiji wararka aad ka rabto SCO',
    'Confirm your email address and the topics you chose. This link is valid for 24 hours.','Xaqiiji cinwaankaaga iimaylka iyo mawduucyada aad dooratay. Xiriirkani wuxuu shaqaynayaa 24 saacadood.'],
  monthly: ['Your monthly sadaqah reminder','Xusuusinta sadaqadaada billaha ah',
    'If you would like to give this month, the SCO website has our donation options. This email is a reminder.','Haddii aad rabto inaad bishan sadaqo bixiso, hababka deeqda ka eeg bogga SCO. Farriintani waa xusuusin.'],
  thank_you: ['Thank you for supporting SCO','Waad ku mahadsan tahay taageerada SCO',
    'Thank you for supporting our work with children and families.','Waad ku mahadsan tahay inaad taageertay shaqada aan u qabanno carruurta iyo qoysaska.'],
  receipt: ['Your verified SCO donation receipt','Rasiidhka deeqdaada la xaqiijiyey',
    'Our finance team has verified this donation. Keep this message for your records.','Kooxda maaliyaddu waxay xaqiijisay deeqdan. Farriintan kaydso si aad tixraac uga dhigato.'],
  sponsorship_opportunity: ['Orphan sponsorship opportunities','Fursadaha kafaala-qaadka agoonta',
    'Learn about SCO’s education and full sponsorship packages.','Wax ka baro kafaala-qaadka waxbarashada iyo kafaala-qaadka guud ee SCO.'],
  sponsor_due: ['Your monthly SCO sponsorship reminder','Xusuusinta kafaala-qaadkaaga billaha ah',
    'Your agreed sponsorship contribution is due. If you have already sent it, thank you. This reminder does not initiate a transfer.','Waxa la gaadhay waqtigii aad ku heshiiseen kafaala-qaadka. Haddii aad hore u dirtay, waad mahadsan tahay. Farriintani waa xusuusin keliya.'],
  emergency: ['SCO emergency appeal','Baaqa gurmadka degdegga ah ee SCO','Read the latest update and the ways you can help.','Akhri warkii ugu dambeeyey iyo sida aad u caawin karto.'],
  ramadan: ['SCO Ramadan appeal','Baaqa Ramadaanka ee SCO','Help support our Ramadan projects.','Taageer mashaariicdeenna Ramadaanka.'],
  eid: ['SCO Eid campaign','Ololaha Ciidda ee SCO','Help children and families celebrate Eid.','Gacan ka geyso farxadda Ciidda ee carruurta iyo qoysaska.'],
  project_update: ['An update from our projects','War ku saabsan mashaariicdeenna','See the work your support helped complete.','Eeg hawlihii lagu dhammaystiray taageeradaada.'],
  impact: ['SCO humanitarian impact report','Warbixinta waxqabadka SCO','Read the latest update on our work with Somali communities.','Akhri warbixinta shaqada aan u qabanno bulshada Soomaaliyeed.'],
  annual: ['Your annual SCO giving summary','Warbixinta sannadlaha ah ee deeqahaaga SCO','This summary includes donations verified by SCO for the period shown.','Warbixintani waxay ka kooban tahay deeqihii ay SCO xaqiijisay muddada ku qoran.'],
  password_reset: ['Reset your SCO staff password','Dib u samayso furahaaga maamulka SCO','Use the secure link below to set a new password. Ignore this email if you did not request it.','Adeegso xiriirka hoose si aad furahaaga u beddesho. Haddii aanad codsan, iska dhaaf farriintan.'],
  test: ['SCO email delivery test','Tijaabada iimaylka SCO','This is a controlled delivery test from Somali Charity Organization.','Tani waa farriin lagu tijaabinayo adeegga iimaylka SCO.'],
};
export const templateIds = Object.keys(templates).filter(id=>!['password_reset','test'].includes(id));
const sadaqahCopy = {
  en: ['Confirm your SCO Sadaqah reminders','Your SCO Sadaqah reminder','Confirm your request within 24 hours. You send each donation yourself.','This is the reminder you requested. Thank you for considering a gift to support SCO’s work with children and families.','Confirm reminders','Donate now','Stop reminders','Website','Email','Call'],
  so: ['Xaqiiji xusuusinta sadaqada SCO','Xusuusinta sadaqada SCO','Ku xaqiiji codsigaaga 24 saacadood gudahood. Adiga ayaa diraya deeq kasta.','Tani waa xusuusintii aad codsatay. Waad ku mahadsan tahay inaad ka fikirayso taageerada carruurta iyo qoysaska.','Xaqiiji xusuusinta','Hadda sadaqa bixi','Jooji xusuusinta','Bogga SCO','Iimayl','Wac'],
  ar: ['أكّد تذكيرات الصدقة من SCO','تذكير الصدقة من SCO','أكّد طلبك خلال ٢٤ ساعة. ترسل كل تبرع بنفسك.','هذا هو التذكير الذي طلبته. شكراً لتفكيرك في دعم عملنا مع الأطفال والأسر.','أكّد التذكيرات','تبرع الآن','أوقف التذكيرات','الموقع','البريد الإلكتروني','اتصل']
};
const scheduleLabels = {
  daily:['Daily','Maalin kasta','يومياً'],weekly:['Weekly','Toddobaad kasta','أسبوعياً'],
  friday:['Every Friday','Jimce kasta','كل جمعة'],monthly:['Monthly','Bil kasta','شهرياً'],
  'monday-thursday':['Every Monday and Thursday','Isniin iyo Khamiis kasta','كل اثنين وخميس'],
};
const photos = {sponsorship_opportunity:'/slides/orphanage/exterior.jpg',project_update:'/slides/food-distribution.jpg',eid:'/slides/eid-support.jpg'};
const escape = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderEmail(kind, language, config, payload = {}) {
  const confirmation=kind==='sadaqah_confirm';
  const sadaqah=confirmation||kind==='sadaqah_reminder';
  const template=sadaqah?[]:templates[kind];
  if(!template)throw Error('unknown-template');
  const so=language==='so';
  const copy=sadaqah?sadaqahCopy[language]||sadaqahCopy.en:null;
  const subject=sadaqah?copy[confirmation?0:1]:payload.title||template[so?1:0];
  const message=sadaqah?copy[confirmation?2:3]:payload.message||template[so?3:2];
  const website=config.origin;
  const button=sadaqah?copy[confirmation?4:5]:kind==='confirm'?(so?'Xaqiiji doorashadaada':'Confirm your preferences'):kind==='password_reset'?(so?'Beddel furaha sirta ah':'Set a new password'):(so?'Booqo bogga SCO':'Visit SCO');
  const cta=payload.url||website;
  const contacts=sadaqah?[
    [copy[7],website],[copy[8]+': info@charity.so','mailto:info@charity.so'],[copy[9]+' +252 61 6666744','tel:+252616666744'],
    ['Facebook','https://www.facebook.com/somali.charity1/'],['YouTube','https://www.youtube.com/@AliKhadaab1/videos'],
  ]:[];
  const footerLinks=contacts.map(([label,url])=>'<a href="'+escape(url)+'" style="color:#075c8c">'+escape(label)+'</a>').join(' · ');
  const footer=payload.manageUrl?' <a href="'+escape(payload.manageUrl)+'" style="color:#075c8c">'+(sadaqah?copy[6]:so?'Beddel doorashada ama ka bax':'Manage preferences or unsubscribe')+'</a>':'';
  const image=photos[kind]?'<img src="'+escape(config.domain+photos[kind])+'" alt="" width="560" style="display:block;max-width:100%;height:auto;border-radius:8px;margin:0 0 22px">':'';
  const languageIndex=language==='ar'?2:so?1:0;
  const date=payload.date&&new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'UTC'}).format(new Date(payload.date+'T00:00:00Z'));
  const lines=sadaqah?[scheduleLabels[payload.schedule]?.[languageIndex],date].filter(Boolean):payload.details||[];
  const details=lines.length?'<ul style="padding-left:22px">'+lines.map(line=>'<li>'+escape(line)+'</li>').join('')+'</ul>':'';
  const htmlContent='<!doctype html><html lang="'+(sadaqah&&language==='ar'?'ar" dir="rtl':so?'so':'en')+'"><body style="margin:0;background:#eef4f8;color:#102942;font:16px/1.6 Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:22px 12px"><table role="presentation" width="100%" style="max-width:620px;background:#fff;border-radius:12px" cellspacing="0" cellpadding="0"><tr><td style="padding:22px 24px;background:#102f4d;color:#fff;border-radius:12px 12px 0 0"><img src="'+escape(config.domain+'/sco-logo.jpeg')+'" width="36" height="36" alt="SCO" style="vertical-align:middle;border-radius:50%;margin-right:10px"><strong>Somali Charity Organization</strong></td></tr><tr><td style="padding:26px 24px">'+image+'<h1 style="font-size:25px;line-height:1.25;margin:0 0 18px">'+escape(subject)+'</h1><p>'+escape(message).replace(/\r?\n/g,'<br>')+'</p>'+details+'<p style="margin-top:25px"><a href="'+escape(cta)+'" style="padding:12px 17px;display:inline-block;background:#075c8c;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">'+escape(button)+'</a></p></td></tr><tr><td style="padding:16px 24px;border-top:1px solid #dee7ee;font-size:13px">Somali Charity Organization · Ceelasha biyaha, Qoor suul'+(footerLinks?'<p>'+footerLinks+'</p>':'')+footer+'</td></tr></table></td></tr></table></body></html>';
  const textContent=[subject,message,...lines,button+': '+cta,...contacts.map(([label,url])=>label+' — '+url),payload.manageUrl&&(sadaqah?copy[6]+': ':'')+payload.manageUrl].filter(Boolean).join('\n\n');
  return {subject,htmlContent,textContent};
}
