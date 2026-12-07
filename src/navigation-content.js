const inquiry = (id,en,so,ar) => [en,so,ar,'/xiriir?topic='+id];
const link = (en,so,ar,href) => [en,so,ar,href];
const project = (slug,en,so,ar) => link(en,so,ar,'/mashaariicda/'+slug);

export const immediateNeeds = [
 inquiry('debtors','Debtors','Dadka deynta lagu leeyahay','الغارمون'),
 inquiry('widows','Widows','Haweenka laga dhintay','الأرامل'),
 inquiry('medical','Medical needs','Baahiyaha caafimaadka','الاحتياجات الصحية'),
 inquiry('no-income','People without income','Dadka aan dakhli lahayn','من لا دخل لهم'),
 inquiry('divorced','Divorced people in need','Dadka la furay ee u baahan taageero','المطلقون المحتاجون للدعم'),
 inquiry('limited-income','People on limited incomes','Dadka dakhligoodu yar yahay','محدودو الدخل'),
 inquiry('student-support','Students','Ardayda','الطلاب'),
];
export const sadaqahOptions = [
 link('Daily Sadaqah','Sadaqo maalinle ah','صدقة يومية','/deeq?schedule=daily'),
 link('Keep giving regularly','Sadaqo joogto ah','داوم على الصدقة','/deeq#periodic-sadaqah'),
 inquiry('atonement','Atonement','Kafaaro','الكفارة'),
 inquiry('fasting-kaffara','Fasting Kaffara','Kafaarada soonka','كفارة الصيام'),
 project('raashinka','Feed people in need','Quudi dadka baahan','إطعام المحتاجين'),
 inquiry('clothes','Clothes donation','Deeq dhar','التبرع بالملابس'),
 inquiry('aqiqah','Aqiqah','Caqiiqo','العقيقة'),
 inquiry('vows','Vows','Nadarka','النذور'),
 link('Sadaqah','Sadaqo','صدقة','/deeq#giving'),
 inquiry('affliction','Sadaqah in hardship','Sadaqada xilliga dhibaatada','الصدقة عند الشدائد'),
 inquiry('sacrifice','Sacrifice','Udxiyo','الأضحية'),
 link('Zakat calculation','Xisaabi sakadaada','حساب الزكاة','/sakada'),
 inquiry('purification','Purify income','Nadiifinta dakhliga','التخلص من المال غير المشروع'),
];
const sponsorship = [
 link('Orphan','Agoon','يتيم','/kafaala-qaadka'),
 inquiry('sponsor-student','Student','Arday','طالب'),
 inquiry('sponsor-family','Family','Qoys','أسرة'),
 inquiry('sponsor-teacher','Teacher','Macallin','معلم'),
 inquiry('sponsor-accessibility','People with disabilities','Dadka naafada ah','الأشخاص ذوو الإعاقة'),
];
const engagement = [
 inquiry('partnership','Become a partner','Nala shuraakoob','كن شريكاً'),
 inquiry('volunteer','Volunteer with us','Nala tabaruc','تطوّع معنا'),
 inquiry('in-kind','In-kind donations','Deeqaha agabka','التبرعات العينية'),
];
export const navigation = [
 {label:['About us','Annaga nagu saabsan','من نحن'],path:'/nagu-saabsan',columns:[
  [[link('About SCO','Nagu saabsan','عن المنظمة','/nagu-saabsan'),[
   link('Who we are','Yaan nahay','من نحن','/nagu-saabsan/yaan-nahay'),
   link('Our mission and vision','Himiladeenna iyo aragtideenna','رسالتنا ورؤيتنا','/nagu-saabsan/himilo'),
   link('Where we work','Goobaha aan ka shaqayno','مناطق عملنا','/nagu-saabsan#goobaha'),
   ...engagement.slice(0,2),link('Contact us','Nala soo xiriir','اتصل بنا','/xiriir')
  ]]],
  [[link('Media center','Xarunta warbaahinta','المركز الإعلامي','/wararka'),[
   link('News','Wararka','الأخبار','/wararka'),link('Photo gallery','Sawirrada','معرض الصور','/sawirrada'),
   link('Project activities','Hawlaha','الأنشطة','/hawlaha'),
   link('YouTube','YouTube','يوتيوب','https://www.youtube.com/@AliKhadaab1/videos'),
   link('Facebook','Facebook','فيسبوك','https://www.facebook.com/somali.charity1/')
  ]]],
  [[link('Governance','Maamulka','الحوكمة','/isla-xisaabtan'),[
   inquiry('governance','Governance inquiries','Su’aalaha maamulka','استفسارات الحوكمة')
  ]],[link('Transparency','Isla-xisaabtan','الشفافية','/isla-xisaabtan'),[
   link('Our impact','Saameynteenna','أثرنا','/saameyn'),
   link('Project reports','Warbixinnada mashaariicda','تقارير المشاريع','/isla-xisaabtan/mashaariic'),
   link('Completed projects','Mashaariicda la dhammeeyey','المشاريع المكتملة','/isla-xisaabtan/dhammeystiran')
  ]]],
 ]},
 {label:['Initiatives & Programs','Hindisayaasha iyo mashaariicda','المبادرات والبرامج'],path:'/hawlaha',columns:[
  [[link('Initiatives','Hindisayaasha','المبادرات','/hawlaha'),[
   engagement[1],sadaqahOptions[1],project('sadaqo-jaariya','Sadaqah Jariyah','Sadaqo jaariya','صدقة جارية')
  ]]],
  [[link('Programs','Mashaariicda','البرامج','/mashaariicda'),[
   project('waxbarashada','Education','Waxbarashada','التعليم'),project('raashinka','Food distribution','Qaybinta raashinka','توزيع الغذاء'),
   project('ceelasha','Water wells','Ceelasha biyaha','آبار المياه'),engagement[2]
  ]]],
  [[link('Online tools','Adeegyada onlaynka','الأدوات الإلكترونية','/sakada'),[
   sadaqahOptions[11],sadaqahOptions[0],link('Fatwa resources','Tixraacyada fatwada','مراجع الفتاوى','/sakada?view=fatwa')
  ]]],
 ]},
 {label:['Relief Campaigns','Ololayaasha gurmadka','حملات الإغاثة'],path:'/mashaariicda/gurmadka',columns:[
  [[null,[project('gurmadka','Emergency relief','Gurmadka degdegga ah','الإغاثة العاجلة'),
   project('ceelasha','Water relief','Gurmadka biyaha','الإغاثة المائية'),project('raashinka','Food assistance','Gargaarka cuntada','المساعدات الغذائية')]]],
 ]},
 {label:['Sadaqah','Sadaqo','صدقة'],path:'/deeq',columns:[
  [[link('Immediate Needs','Baahiyaha degdegga ah','الاحتياجات العاجلة','/deeq#immediate-needs'),immediateNeeds],
   [link('Sadaqah & Kaffarat','Sadaqo iyo kafaaro','الصدقات والكفارات','/deeq#sadaqah-options'),sadaqahOptions]],
 ],footer:true},
 {label:['Sponsorship','Kafaala-qaadka','الكفالة'],path:'/kafaala-qaadka',columns:[[[null,sponsorship]]],footer:true},
 {label:['Projects','Mashaariicda','المشاريع'],path:'/mashaariicda',columns:[
  [[null,[project('ceelasha','Water wells','Ceelasha biyaha','آبار المياه'),project('waxbarashada','Education and schools','Waxbarashada iyo dugsiyada','التعليم والمدارس'),
   project('raashinka','Food distribution','Qaybinta raashinka','توزيع الغذاء'),project('agoonta','Orphan care','Daryeelka agoonta','رعاية الأيتام'),
   project('gurmadka','Humanitarian relief','Gurmadka bani’aadannimo','الإغاثة الإنسانية'),project('sadaqo-jaariya','Completed mosque','Masjidka la dhammaystiray','المسجد المكتمل')]]],
 ],footer:true}
];

export const localeIndex = locale => locale==='ar'?2:locale==='so'?1:0;

export function inquiryLabel(topic,locale) {
 const href='/xiriir?topic='+topic;
 const items=navigation.flatMap(group=>group.columns.flatMap(column=>column.flatMap(([,entries])=>entries)));
 return items.find(entry=>entry[3]===href)?.[localeIndex(locale)];
}

