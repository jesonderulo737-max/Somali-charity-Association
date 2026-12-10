import React, { useState } from 'react';
import { useLanguage } from './Language.jsx';
import { zakatEstimate } from './calculations.js';
import { fatwas, livestockDue, livestockThresholds, zakatTopics } from './zakat-data.js';
import './zakat.css';

const labels = {
  title:['Zakat Calculator','Xisaabiyaha sakada','حاسبة الزكاة'], money:['Money','Lacag','النقود'],
  gold:['Gold','Dahab','الذهب'], cattle:['Cattle','Lo’da','الأبقار'], livestock:['Livestock','Xoolaha','الأنعام'],
  stocks:['Stocks','Saamiyada','الأسهم'], general:['General','Guud','عام'], silver:['Silver','Qalin','الفضة'],
  commerce:['Commerce','Ganacsi','التجارة'], plantation:['Crops','Dalagyada','الزروع'], fitr:['Zakat al-Fitr','Sakada fidriga','زكاة الفطر'],
  quick:['Quick calculator','Xisaab degdeg ah','حاسبة سريعة'], detail:['Detailed calculator','Xisaab faahfaahsan','حاسبة مفصلة'],
  year:['Holding period','Muddada lahaanshaha','مدة امتلاك المال'], choose:['Choose a holding period','Dooro muddada','اختر المدة'],
  lunar:['A full lunar year','Sannad Hijri oo buuxa','حول قمري كامل'], short:['Less than one lunar year','Wax ka yar sannad Hijri','أقل من حول قمري'],
  cashRate:['Rate on eligible cash','Heerka lacagta','نسبة زكاة النقود'], rate:['Zakat rate','Heerka sakada','نسبة الزكاة'], amount:['Total zakatable assets','Wadarta hantida sakadu ku waajibto','إجمالي الأموال الزكوية'],
  cash:['Cash on hand','Lacagta caddaanka ah','النقد الموجود'], bank:['Savings and deposits','Kaydka iyo lacagta bangiga','المدخرات والودائع'],
  other:['Other zakatable assets','Hantida kale ee sakadu ku waajibto','الأموال الزكوية الأخرى'],
  debts:['Eligible deductions','Deymaha la jari karo','الديون القابلة للخصم'],
  price:['Current price per gram of 24K gold','Qiimaha garaamka dahabka 24K','سعر غرام الذهب عيار ٢٤'],
  nisab:['Nisab threshold','Xadka nisaabka','حد النصاب'], pure:['85 g of pure gold','85 g oo dahab saafi ah','٨٥ غراماً من الذهب الخالص'],
  cashNisab:['Nisab amount in your selected currency','Qaddarka nisaabka ee lacagta aad dooratay','مبلغ النصاب بالعملة المختارة'],
  cashBasis:['Nisab is the minimum wealth threshold. Enter the amount for the gold or silver standard you follow, in the same currency as your assets.','Nisaabku waa xadka ugu yar ee hantida. Geli nisaabka dahabka ama qalinka aad raacdo, adigoo isticmaalaya isla lacagta hantidaada.','النصاب هو الحد الأدنى للمال. أدخل قيمة نصاب الذهب أو الفضة الذي تتبعه بنفس عملة أموالك.'],
  net:['Net eligible assets','Hantida sakada ee saafiga ah','صافي الأموال الزكوية'],
  pureWeight:['Pure gold equivalent (g)','Miisaanka dahabka saafiga ah (g)','ما يعادل الذهب الخالص (غرام)'],
  below:['Your eligible amount is below nisab.','Hantidaadu ma gaadhin nisaabka.','أموالك الزكوية دون النصاب.'],
  incompleteYear:['A full lunar year has not elapsed.','Sannad Hijri oo buuxa ma dhammaan.','لم يكتمل الحول القمري.'],
  example:['Worked example','Tusaale xisaabeed','مثال توضيحي'],
  moneyExample:['Suppose your nisab is 8,500 USD. After a full lunar year, 10,000 USD in eligible assets minus 1,000 USD in eligible deductions leaves 9,000 USD. That meets nisab, so 9,000 × 2.5% = 225 USD. With only 100 USD in eligible assets, the estimate is 0 USD.','Haddii nisaabku yahay 8,500 USD, sannad Hijri oo buuxana dhammaaday, 10,000 USD oo hanti ah marka laga jaro 1,000 USD oo deyn la jari karo waxaa hadhaya 9,000 USD. Nisaabku wuu buuxsamay: 9,000 × 2.5% = 225 USD. Haddii hantidu tahay 100 USD oo keliya, qiyaastu waa 0 USD.','إذا كان النصاب 8,500 دولار واكتمل الحول، فإن 10,000 دولار من الأموال الزكوية ناقص 1,000 دولار من الخصومات المؤهلة يساوي 9,000 دولار. وقد بلغ النصاب، فتكون الزكاة 225 دولاراً (9,000 × 2.5%). وإذا كان المال 100 دولار فقط، فالتقدير صفر.'],
  goldExample:['After a full lunar year, 120 g of 18K gold equals 90 g of pure gold (120 × 18 ÷ 24), above the 85 g threshold used here. At an illustrative 100 USD per gram of 24K gold, 9,000 × 2.5% = 225 USD.','Sannad Hijri oo buuxa ka dib, 120 g oo dahab 18K ah waxay u dhigantaa 90 g oo dahab saafi ah (120 × 18 ÷ 24), kana badan nisaabka 85 g ee halkan lagu adeegsado. Haddii garaamka 24K tusaale ahaan yahay 100 USD, 9,000 × 2.5% = 225 USD.','بعد اكتمال الحول، يعادل 120 غراماً من ذهب عيار 18 مقدار 90 غراماً من الذهب الخالص (120 × 18 ÷ 24)، وهو فوق نصاب 85 غراماً المستخدم هنا. بسعر افتراضي قدره 100 دولار للغرام عيار 24، تكون الزكاة 225 دولاراً (9,000 × 2.5%).'],
  stocksExample:['Suppose your nisab is 8,500 USD and you have 9,000 USD in eligible shares plus 500 USD in dividends counted separately. After a full lunar year, 9,500 × 2.5% = 237.50 USD.','Haddii nisaabku yahay 8,500 USD, saamiyada u qalmaana yihiin 9,000 USD iyo 500 USD oo faa’iido si gaar ah loo tiriyey, sannad Hijri oo buuxa ka dib 9,500 × 2.5% = 237.50 USD.','إذا كان النصاب 8,500 دولار ولديك أسهم زكوية بقيمة 9,000 دولار وأرباح منفصلة بقيمة 500 دولار، فبعد اكتمال الحول تكون الزكاة 237.50 دولاراً (9,500 × 2.5%).'],
  livestockExample:['For example, 40 qualifying grazing sheep held for a full lunar year yield one sheep or goat under this calculator’s schedule. Enter eligible trade assets and saved proceeds separately and supply a cash nisab for that estimate.','Tusaale ahaan, 40 ido daaqa oo shuruudaha buuxiyey sannad Hijri oo buuxa waxay keenayaan hal neef oo ido ama riyo ah. Hantida ganacsiga iyo dakhliga kaydsan si gooni ah u geli, kuna dar nisaabka lacagta.','مثلاً، في 40 رأساً من الغنم السائمة المستوفية للشروط بعد اكتمال الحول شاة واحدة وفق هذه الحاسبة. أدخل أموال التجارة والعائد المدخر بشكل منفصل وأدخل نصاب النقود لتقدير زكاتها.'],
  weight:['Weight in grams','Miisaanka garaam ahaan','الوزن بالغرام'], purity:['Gold purity','Saafinimada dahabka','عيار الذهب'],
  add:['Add row','Ku dar saf','أضف صفاً'], remove:['Remove row','Ka saar safka','احذف الصف'], total:['Gold holdings','Dahabka','الذهب المملوك'],
  herds:['Grazing livestock held for a lunar year','Xoolaha daaqa ee sannad Hijri kuu buuxsamay','الأنعام السائمة التي حال عليها الحول'],
  species:['Animal type','Nooca xoolaha','نوع الأنعام'], count:['Number of animals','Tirada xoolaha','عدد الرؤوس'],
  camels:['Camels','Geel','الإبل'], cows:['Cattle','Lo’','البقر'], sheep:['Sheep and goats','Ido iyo riyo','الغنم والماعز'],
  trade:['Eligible livestock trade assets','Hantida ganacsiga xoolaha ee sakadu ku waajibto','أصول تجارة الأنعام الزكوية'],
  milk:['Eligible retained milk proceeds','Dakhliga caanaha ee la kaydiyey','مدخرات عائد الحليب الزكوية'],
  work:['Eligible retained work proceeds','Dakhliga shaqada ee la kaydiyey','مدخرات عائد العمل الزكوية'],
  stockValue:['Zakatable value of shares','Qiimaha saamiyada ee sakadu ku waajibto','القيمة الزكوية للأسهم'],
  stockCash:['Eligible dividends held as cash','Faa’iidada saamiyada ee kuu kaydsan','الأرباح النقدية الزكوية'],
  stockNote:['Use market value for shares held for resale. For long-term holdings, use your eligible share of underlying assets and verify the basis with a scholar. Count dividends only once.','Saamiyada iibka u adeegso qiimaha suuqa. Maalgashiga muddada dheer, xisaabi qaybtaada hantida sakadu ku waajibto oo culimo la hubi. Faa’iidada mar keliya tirso.','استخدم القيمة السوقية لأسهم المتاجرة. وللاستثمار طويل الأجل، تحقّق من حصتك من الأصول الزكوية مع مختص. احسب الأرباح مرة واحدة.'],
  cattleNote:['The animal estimate uses grazing-herd thresholds. Keep trade assets and saved proceeds separate from the herd count. Verify complex cases with a qualified scholar.','Qiyaasta xooluhu waxay ku salaysan tahay xoolaha daaqa. Kala saar tirada xoolaha iyo lacagta ganacsiga. Xaaladaha adag culimo la hubi.','يستند التقدير إلى نصاب الأنعام السائمة. افصل أموال التجارة عن عدد الرؤوس، وراجع مختصاً للحالات المعقدة.'],
  calculate:['Calculate Zakat','Xisaabi sakada','احسب الزكاة'], result:['Estimated Zakat','Qiyaasta sakada','الزكاة المقدّرة'],
  zeroAnimals:['No livestock due under these inputs.','Tiradan sako xoolaad kuma waajibto.','لا تجب زكاة الأنعام وفق هذه البيانات.'],
  donate:['Ask SCO about giving Zakat','SCO weydii sida sakada loo bixiyo','اسأل المنظمة عن إخراج الزكاة'], about:['About Zakat','Ku saabsan sakada','عن الزكاة'],
  guidance:['Confirm eligibility and any deductions with a qualified scholar. Use one currency throughout.','U-qalmidda iyo deynta aad jarayso culimo la hubi. Hal lacag isticmaal.','تحقق من شروط الوجوب والخصومات مع مختص، واستخدم عملة واحدة.'],
  fatwa:['Fatwa','Fatwo','الفتاوى'], common:['Common questions','Su’aalaha caanka ah','الأسئلة الشائعة'],
  category:['Fatwa category','Qaybta fatwada','فئة الفتوى'], number:['Available resources','Tirada tixraacyada','المراجع المتاحة'],
  search:['Search Fatwa','Raadi fatwo','ابحث عن فتوى'], all:['All categories','Dhammaan qaybaha','كل الفئات'],
  empty:['No resources match. Try another topic or ask a scholar.','Waxba lama helin. Dooro mawduuc kale ama culimo weydii.','لا توجد نتائج. جرّب موضوعاً آخر أو اسأل مختصاً.'],
  ask:['Ask a qualified scholar','Weydii culimo','اسأل مختصاً'], videos:['Zakat videos in Somali','Muuqaallada sakada ee Soomaaliga','فيديوهات الزكاة بالصومالية'],
  watch:['Watch on YouTube','Ka daawo YouTube','شاهد على يوتيوب'], show:['Play video','Daar muuqaalka','شغّل الفيديو'],
  currency:['Currency','Lacagta','العملة'],
  currencyHint:['Changing currency clears monetary amounts.','Beddelidda lacagtu waxay tirtiraysaa qaddarrada lacagta.','يؤدي تغيير العملة إلى مسح المبالغ المدخلة.'],
  flock:['sheep or goats','ido ama riyo','من الغنم'], makhad:['Bint Makhad','Bint Makhaad','بنت مخاض'],
  labun:['Bint Labun','Bint Labuun','بنت لبون'], hiqqah:['Hiqqah','Xiqqo','حِقّة'], jadhaa:['Jadha’ah','Jadco','جذعة'],
  tabi:['Tabi’','Tabiic','تبيع'], musinnah:['Musinnah','Musinno','مُسنّة'],
};

const sections = [['money','wallet'],['gold','gold'],['livestock','herd'],['stocks','chart']];
const currencies = ['USD','SOS','QAR','EUR','GBP'];
const fatwaRoute = '/sakada?view=fatwa';
const calculatorRoute = '/sakada';
const initialRows = [{id:0,kind:'24',value:''}];

function Numeric({label, name, whole=false, required=false, min=0, max}){
  return <label className="zk-field">{label}<input name={name} type="number" inputMode={whole?'numeric':'decimal'} min={min} max={max} step={whole?'1':'0.01'} required={required}/></label>;
}

function Questions({t,index}){
  return <aside className="zk-card zk-questions"><h2>{t('common')}</h2>
    {fatwas.slice(0,6).map(([topic,...item])=><a key={topic} href={item[3]}>{item[index]}<span aria-hidden="true">›</span></a>)}
  </aside>;
}

function Fatwa({t,index}){
  const [topic,setTopic]=useState('');
  const [search,setSearch]=useState('');
  const [query,setQuery]=useState('');
  const matching=fatwas.filter(item=>(!topic||item[0]===topic)&&item.slice(1,4).some(text=>text.toLocaleLowerCase().includes(query)));
  return <div className="zk-columns">
    <div className="zk-stack">
      <div className="zk-strip"><span>{t('category')}</span><span>{t('number')}</span></div>
      {!topic&&!query&&zakatTopics.map(key=><button className="zk-card zk-topic" type="button" key={key} onClick={()=>setTopic(key)}>
        <span>{t(key)}</span><strong>{fatwas.filter(item=>item[0]===key).length}</strong>
      </button>)}
      {(topic||query)&&<section className="zk-card zk-questions" aria-live="polite"><h2>{topic?t(topic):t('search')}</h2>
        {matching.length?matching.map(([key,...item])=><a key={key} href={item[3]}>{item[index]}<span aria-hidden="true">›</span></a>):<p>{t('empty')}</p>}
      </section>}
    </div>
    <div className="zk-stack">
      <form className="zk-card zk-stack" onSubmit={event=>{event.preventDefault();setQuery(search.trim().toLocaleLowerCase());}}>
        <label className="zk-field">{t('search')}<input type="search" value={search} onChange={event=>setSearch(event.target.value)}/></label>
        <label className="zk-field">{t('category')}<select value={topic} onChange={event=>setTopic(event.target.value)}><option value="">{t('all')}</option>{zakatTopics.map(key=><option key={key} value={key}>{t(key)}</option>)}</select></label>
        <button className="zk-primary" type="submit">{t('search')}</button>
      </form>
      <a className="zk-card zk-resource" href="https://www.islamweb.net/en/fatwa/">{t('ask')} ↗</a>
      <Questions t={t} index={index}/>
    </div>
  </div>;
}

const lectures = [
  {id:'yTgWMrpxbZ0',title:'Zakada lacagta ma dahab baa mise qalin?',speaker:'Dr. Sheekh Maxamuud Shibli'},
  {id:'dpkr--h-roE',title:'Su’aalo ku saabsan sakada iyo shirkadaha',speaker:'Sheekh Maxamed Cabdi Umal',source:'https://islamhouse.com/so/videos/898810/',more:'https://islamhouse.com/so/category/461271/videos/so/1',poster:'https://d1.islamhouse.com/data/so/ih_videos/pic/pic_index/898810.jpg'},
  {id:'0OUMDdOAhyA',title:'Sakada fidriga',speaker:'Sheekh Xasan Daheeye Axmed',source:'https://islamhouse.com/so/videos/898816/',poster:'https://d1.islamhouse.com/data/so/ih_videos/pic/pic_index/898816.jpg'},
];
function LectureCard({lecture,t,playing,onPlay}){
  const remotePoster='https://i.ytimg.com/vi/'+lecture.id+'/hqdefault.jpg';
  const [poster,setPoster]=useState('/api/zakat-thumbnail?id='+lecture.id);
  const [unavailable,setUnavailable]=useState(false);
  return <article className="zk-card zk-video-card">
    <div className="zk-video-frame">
      {playing?<iframe src={'https://www.youtube-nocookie.com/embed/'+lecture.id+'?autoplay=1'} title={lecture.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>
        :<button type="button" className="zk-video-poster" onClick={onPlay} aria-label={t('show')+': '+lecture.title}>
          {!unavailable&&<img src={poster} alt="" loading="eager" decoding="async" referrerPolicy="no-referrer" onError={()=>{if(poster.startsWith('/api/'))setPoster(remotePoster);else if(lecture.poster&&poster!==lecture.poster)setPoster(lecture.poster);else setUnavailable(true);}}/>}
          <span className="zk-play" aria-hidden="true"><img src="/icons/zakat/mdi-play-circle.svg" alt=""/></span>
        </button>}
    </div>
    <div className="zk-video-copy">
      <h3 lang="so">{lecture.title}</h3><p lang="so">{lecture.speaker}</p>
      <a href={'https://www.youtube.com/watch?v='+lecture.id}>{t('watch')} ↗</a>
      {lecture.source&&<a href={lecture.source} lang="so">{lecture.more?'Qaybta 1':'Daawo muuqaalka'} ↗</a>}
      {lecture.more&&<a href={lecture.more} lang="so">Qaybaha kale ↗</a>}
    </div>
  </article>;
}
function Videos({t}){
  const [playing,setPlaying]=useState(null);
  return <section id="zakat-videos" className="zk-media"><h2>{t('videos')}</h2>
    <div className="zk-video-grid">{lectures.map(lecture=><LectureCard key={lecture.id} lecture={lecture} t={t} playing={playing===lecture.id} onPlay={()=>setPlaying(lecture.id)}/>)}</div>
  </section>;
}

export function Zakat(){
  const { locale }=useLanguage();
  const index=locale==='so'?1:locale==='ar'?2:0;
  const t=key=>labels[key][index];
  const isFatwa=new window.URLSearchParams(window.location.search).get('view')==='fatwa';
  const [section,setSection]=useState('money');
  const [mode,setMode]=useState('quick');
  const [currency,setCurrency]=useState('USD');
  const [year,setYear]=useState('');
  const [price,setPrice]=useState('');
  const [rows,setRows]=useState(initialRows);
  const [result,setResult]=useState(null);
  const gold=section==='gold', livestock=section==='livestock', stocks=section==='stocks';
  const reset=()=>setResult(null);
  const money=value=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(value);
  const number=value=>new Intl.NumberFormat(locale).format(value);
  const nisab=Number(price);
  function switchSection(key){
    if (key===section) return;
    if (gold || key==='gold') setPrice('');
    setSection(key);setRows(key==='livestock'?[{id:0,kind:'camels',value:''}]:initialRows);reset();
  }
  function addRow(){
    setRows(current=>[...current,{id:Math.max(-1,...current.map(row=>row.id))+1,kind:gold?'24':'camels',value:''}]);
    reset();
  }
  function calculate(event){
    event.preventDefault();
    const data=new window.FormData(event.currentTarget);
    const sum=(...names)=>names.reduce((total,name)=>total+Number(data.get(name)||0),0);
    const goldGrams=gold?rows.reduce((total,row)=>total+Math.round(Number(row.value)*100)*Number(row.kind),0)/2400:0;
    const amount=gold?goldGrams*Number(price):stocks?sum('stocks','dividends'):livestock?sum('trade','milk','work'):
      mode==='quick'?sum('assets'):sum('cash','bank','other');
    const deductions=sum('debts');
    const net=Math.max(0,amount-deductions);
    const below=gold?goldGrams<85:(!livestock||amount>0)&&net<nisab;
    const estimate=year==='short'?0:gold?(below?0:Math.round(amount*2.5)/100):
      amount===0?0:zakatEstimate(amount,deductions,nisab);
    const animals=livestock&&year==='lunar'?Object.keys(livestockThresholds).flatMap(kind=>{
      const count=rows.filter(row=>row.kind===kind).reduce((total,row)=>total+Number(row.value),0);
      const options=livestockDue(kind,count);
      if(!options||!options[0].length)return [];
      return [options.map(option=>option.filter(([quantity])=>quantity).map(([quantity,type])=>number(quantity)+' '+t(type)).join(' + '))];
    }):[];
    setResult({estimate,animals,net,goldGrams,below});
  }
  return <section className="zk" id="zakat" aria-labelledby="zakat-title">
    <div className="zk-wrap">
      <div className="zk-nav" role="navigation" aria-label={t('about')}>
        <a aria-current={!isFatwa?'page':undefined} href={calculatorRoute}>{t('title')}</a>
        <a className="zk-nav-fatwa" aria-current={isFatwa?'page':undefined} href={fatwaRoute}><span className="zk-icon" data-icon="book" aria-hidden="true"/>{t('fatwa')}</a>
        <a href="#zakat-videos">{t('videos')}</a>
        <a href="/xiriir">{t('donate')}</a>
      </div>
      <h1 id="zakat-title" className="zk-title">{t(isFatwa?'fatwa':'title')}</h1>
      {isFatwa?<Fatwa t={t} index={index}/>:<>
        <div className="zk-tabs" role="group" aria-label={t('category')}>
          {sections.map(([key,icon])=><button type="button" key={key} aria-pressed={section===key} onClick={()=>switchSection(key)}>
            <span className="zk-icon" data-icon={icon} aria-hidden="true"/>{t(key)}
          </button>)}
        </div>
        <div className="zk-columns">
          <div className="zk-stack">
            <form className="zk-card zk-form" key={section} onSubmit={calculate} onChange={reset}>
              {section==='money'&&<div className="zk-modes" role="group" aria-label={t('title')}>
                {['quick','detail'].map(key=><button type="button" key={key} aria-pressed={mode===key}
                  onClick={()=>{setMode(key);reset();}}>{t(key)}</button>)}
              </div>}
              <div className="zk-fields zk-pair">
                <label className="zk-field">{t('year')}<select required value={year} onChange={event=>setYear(event.target.value)}>
                  <option value="">{t('choose')}</option><option value="lunar">{t('lunar')}</option><option value="short">{t('short')}</option>
                </select></label>
                <label className="zk-field">{t('currency')}<select value={currency} aria-describedby="zk-currency-hint" onChange={event=>{setCurrency(event.target.value);setPrice('');}}>
                  {currencies.map(code=><option key={code}>{code}</option>)}
                </select></label>
              </div>
              <small id="zk-currency-hint">{t('currencyHint')}</small>
              <p className="zk-strip"><span>{t(livestock?'cashRate':'rate')}</span><strong>{year?(year==='lunar'?'2.5%':'0%'):'—'}</strong></p>
              <label className="zk-field">{t(gold?'price':'cashNisab')}
                <input type="number" min="0.01" step="0.01" inputMode="decimal" required={year==='lunar'&&(gold||!livestock)} value={price} onChange={event=>setPrice(event.target.value)}/>
              </label>
              {!gold&&<small>{t('cashBasis')}</small>}
              {(gold||livestock)&&<fieldset className="zk-rows"><legend>{t(gold?'total':'herds')}</legend>
                {rows.map(row=><div className="zk-row" key={row.id}>
                  <label className="zk-field">{t(gold?'purity':'species')}<select value={row.kind} onChange={event=>setRows(old=>old.map(item=>item.id===row.id?{...item,kind:event.target.value}:item))}>
                    {(gold?['24','22','21','18','14','10','9']:Object.keys(livestockThresholds)).map(key=><option key={key} value={key}>{gold?key+'K':t(key)}</option>)}
                  </select></label>
                  <label className="zk-field">{t(gold?'weight':'count')}<input type="number" min="0" max={gold?10000000:1000} step={gold?'0.01':'1'}
                    required={gold} value={row.value} onChange={event=>setRows(old=>old.map(item=>item.id===row.id?{...item,value:event.target.value}:item))}/></label>
                  <button className="zk-remove" type="button" disabled={rows.length===1} aria-label={t('remove')} onClick={()=>{setRows(old=>old.filter(item=>item.id!==row.id));reset();}}>−</button>
                </div>)}
                <button className="zk-secondary" type="button" disabled={rows.length>=30} onClick={addRow}>+ {t('add')}</button>
              </fieldset>}
              {section==='money'&&(mode==='quick'?<Numeric key={currency} label={t('amount')} name="assets" required/>:
                <div className="zk-fields" key={currency}>{['cash','bank','other','debts'].map(key=><Numeric key={key} label={t(key)} name={key}/>)}</div>)}
              {stocks&&<div className="zk-fields" key={currency}><Numeric label={t('stockValue')} name="stocks" required/><Numeric label={t('stockCash')} name="dividends"/></div>}
              {livestock&&<div className="zk-fields" key={currency}>{['trade','milk','work'].map(key=><Numeric key={key} label={t(key)} name={key}/>)}</div>}
              <button type="submit" className="zk-primary zk-submit">{t('calculate')}</button>
              {result&&<div className="zk-result" role="status">
                <h2>{t('result')}</h2>
                {result.estimate===null?<p>{t('cashNisab')}</p>:<strong>{money(result.estimate)}</strong>}
                <p>{gold?t('pureWeight'):t('net')} · {gold?number(result.goldGrams):money(result.net)}</p>
                {year==='short'?<p>{t('incompleteYear')}</p>:result.below&&<p>{t('below')}</p>}
                {livestock&&(result.animals.length?result.animals.map(options=><p key={options[0]}>{options.join(' / ')}</p>):<p>{t('zeroAnimals')}</p>)}
                <a href="/xiriir">{t('donate')} ↗</a>
              </div>}
            </form>
            <article className="zk-card"><h2>{t(stocks?'stocks':livestock?'livestock':gold?'gold':'about')}</h2>
              <h3>{t('example')}</h3><p>{t(section+'Example')}</p>
              <p>{t(stocks?'stockNote':livestock?'cattleNote':'guidance')}</p>
            </article>
          </div>
          <div className="zk-stack">
            <aside className="zk-card zk-nisab"><h2>{t('nisab')}</h2>
              {livestock?Object.entries(livestockThresholds).map(([kind,count])=><div key={kind}>{t(kind)} · {number(count)}+</div>):
                <strong>{gold?t('pure'):nisab?money(nisab):'—'}</strong>}
            </aside>
            <a className="zk-card zk-resource zk-fatwa-resource" href={fatwaRoute}><span><span className="zk-icon" data-icon="book" aria-hidden="true"/>{t('fatwa')}</span><span aria-hidden="true">↗</span></a>
            <Questions t={t} index={index}/>
          </div>
        </div>
      </>}
      <Videos t={t}/>
    </div>
  </section>;
}
