import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {Campaigns,VideoDialog} from './Campaigns.jsx';
import {About} from './About.jsx';
import {News,NewsArticle} from './News.jsx';
import {PublishedNewsArticle,PublishedProjects} from './PublishedContent.jsx';
import {SiteHeader} from './SiteHeader.jsx';
import {SiteFooter} from './SiteFooter.jsx';
import {Home} from './Home.jsx';
import {GivingHub} from './GivingPortal.jsx';
import {Zakat} from './Zakat.jsx';
import {Graduates} from './Graduates.jsx';
import {Scholarships} from './Scholarships.jsx';
import {ProjectGallery} from './ProjectGallery.jsx';
import {ActivitySummary} from './ActivitySummary.jsx';
import {Contact} from './SocialStories.jsx';
import {Sponsorship} from './Sponsorship.jsx';
import {DonationDialog} from './Donations.jsx';
import {givingPrograms,selectedProgram,amountText,programLabel} from './donations.js';
import {campaignProgram} from './localization.js';
import {resolveRoute,legacyPages} from './routes.js';
import {installSiteMotion} from './site-motion.js';
import {ProjectGrid,ProjectDetail,InstitutionDetail,TransparencyPage,ImpactPage} from './NgoPages.jsx';
const causes=givingPrograms.map(p=>p.name);
function Breadcrumb({route}){
 const {t}=useLanguage();
 const parents={
  article:['/wararka','Wararka'],'published-article':['/wararka','Wararka'],
  'project-detail':['/mashaariicda','Mashaariicda'],'institution-detail':['/nagu-saabsan','Nagu saabsan'],
  'report-detail':['/isla-xisaabtan','Isla-xisaabtan']
 };
 const parent=parents[route.id];
 return <nav className="breadcrumbs" aria-label={t("Bogga aad joogto")}>
  <a href="/">{t("Bogga hore")}</a><span aria-hidden="true">/</span>
  {parent&&<><a href={parent[0]}>{t(parent[1])}</a><span aria-hidden="true">/</span></>}
  <span aria-current="page">{t(route.label)}</span>
 </nav>;
}
function PageContent({route,onWatch,onSupport,onProgramDonate,giving}){
 const {t}=useLanguage();

 switch(route.id){
  case 'giving':return <GivingHub giving={giving} onProgramDonate={onProgramDonate}/>;
  case 'projects':return <><section className="section ngo-project-overview"><div className="section-heading"><h1>{t('Mashaariicdeenna')}</h1></div><ProjectGrid filterable/></section><Campaigns onWatch={onWatch} onSupport={onSupport}/><PublishedProjects/></>;
  case 'project-detail':return <ProjectDetail project={route.project} onDonate={onProgramDonate}/>;
  case 'institution-detail':return <InstitutionDetail item={route.item}/>;
  case 'transparency':return <TransparencyPage/>;
  case 'report-detail':return <TransparencyPage item={route.item}/>;
  case 'impact':return <ImpactPage/>;
  case 'news':return <News page/>;
  case 'article':return <NewsArticle article={route.article}/>;
  case 'published-article':return <PublishedNewsArticle slug={route.slug}/>;
  case 'about':return <About page/>;
  case 'photos':return <><Scholarships page/><ProjectGallery/></>;
  case 'graduates':return <Graduates page/>;
  case 'activities':return <ActivitySummary page/>;
  case 'zakat':return <Zakat/>;
  case 'sponsorship':return <Sponsorship/>;
  case 'contact':return <Contact page/>;
  default:return <section className="section not-found"><span className="eyebrow">404</span><h1>{t("Boggan lama helin.")}</h1><p>{t("Bogga aad raadinayso lama helin. Waxaa laga yaabaa in cinwaankiisu is beddelay.")}</p><a className="primary" href="/">{t("Ku noqo bogga hore")}</a></section>;
 }
}
export function App(){
 const {t,locale}=useLanguage();

 const [screen,setScreen]=useState(()=>({route:resolveRoute(window.location.pathname,window.location.hash),key:0}));
 const [cause,setCause]=useState(causes[0]),[monthly,setMonthly]=useState(false),[amount,setAmount]=useState('0.5'),[video,setVideo]=useState(null),[donation,setDonation]=useState(false);
 const scrollTarget=useRef(window.history.state?.scoScrollY??0);
 const route=screen.route;
 useEffect(()=>installSiteMotion(document.getElementById('root'),null),[screen.key]);
 useEffect(()=>{
  const oldRestoration=window.history.scrollRestoration;window.history.scrollRestoration='manual';
  const initial=resolveRoute(window.location.pathname,window.location.hash);
  if(window.location.pathname!==initial.path||legacyPages[window.location.hash]){window.history.scrollRestoration=oldRestoration;window.location.replace(initial.path+window.location.search);return;}
  function pop(event){scrollTarget.current=event.state?.scoScrollY??0;setScreen(previous=>({route:resolveRoute(window.location.pathname,window.location.hash),key:previous.key+1}));}
  function follow(event){
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const anchor=event.target.closest?.('a[href]');if(!anchor||anchor.target||anchor.hasAttribute('download'))return;
   const href=anchor.getAttribute('href');if(href==='#main')return;
   const url=new window.URL(anchor.href,window.location.href);if(url.origin!==window.location.origin||['/staff','/supporter'].includes(url.pathname))return;
   if(url.hash&&!legacyPages[url.hash])return;
   const next=resolveRoute(url.pathname,url.hash);event.preventDefault();
   const articleLanguage=new window.URLSearchParams(window.location.search).get('lang');
   if(articleLanguage&&!url.searchParams.has('lang'))url.searchParams.set('lang',articleLanguage);
   window.history.replaceState({...window.history.state,scoScrollY:window.scrollY},'',window.location.href);
   const destination=next.path+url.search;
   if(window.location.pathname+window.location.search+window.location.hash!==destination)window.history.pushState({scoScrollY:0},'',destination);
   scrollTarget.current=0;setScreen(previous=>({route:next,key:previous.key+1}));
  }
  window.addEventListener('popstate',pop);document.addEventListener('click',follow);
  return()=>{window.removeEventListener('popstate',pop);document.removeEventListener('click',follow);window.history.scrollRestoration=oldRestoration;};
 },[]);
 useLayoutEffect(()=>{
  setDonation(false);setVideo(null);
  const anchorId=window.location.hash.slice(1);
  const section=['goobaha','giving','periodic-sadaqah','immediate-needs','sadaqah-options','zakat-videos','supporters'].includes(anchorId)
    ?document.getElementById(anchorId):null;
  const target=section?.querySelector('h2')??document.querySelector(route.id==='home'?'main':'main h1');
  target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});
  if(section)section.scrollIntoView({block:'start',behavior:'instant'});
  else window.scrollTo({top:scrollTarget.current,left:0,behavior:'instant'});
 },[screen.key,route]);
 useEffect(()=>{
  const label=t(route.label);
  document.title=route.id==='home'?'SCO — '+t('Ururka Samafalka Soomaaliyeed'):label+' — SCO';
  document.querySelector('meta[name="description"]')?.setAttribute('content',t(route.description??route.label));
  const canonical=document.querySelector('link[rel="canonical"]');
  if(route.id==='not-found'||route.id==='published-article')canonical.removeAttribute('href');
  else canonical.href='https://somalicharity1.org'+route.path;
 },[route,t]);
 function changeCause(name){setCause(name);const program=selectedProgram(name);setAmount(program.minimumUSD===null?'':String(program.minimumUSD));}
 function supportProgram(category){changeCause(campaignProgram(category));setDonation(true);}
 const giving=<section className="giving giving-direct" id="giving" aria-label={t("Dooro deeqdaada")}><div><h2>{t("Mashruuc taageer")}</h2><p>{t("Dooro mashruuca aad rabto inaad sadaqadaada ku bixiso.")}</p></div><label className="sr-only" htmlFor="cause">{t("Dooro mashruuca aad taageerayso")}</label><select id="cause" value="" onChange={e=>{changeCause(e.target.value);setDonation(true);}}><option value="" disabled>{t("Dooro mashruuc")}</option>{causes.map(c=><option key={c} value={c}>{t(programLabel(c))}{selectedProgram(c).minimumUSD===null?' — '+t("hubi qaddarka"):' — '+t('laga bilaabo')+' $'+amountText(selectedProgram(c).minimumUSD)}</option>)}</select><button className="give-button" onClick={()=>setDonation(true)}>{t("Hadda sadaqa bixi →")}</button></section>;
 function donateTo(name){changeCause(name);setMonthly(false);setDonation(true);}
 return <>
  <a className="skip" href="#main">{t("U gudub qoraalka bogga")}</a>
  <SiteHeader currentPath={route.path}/>
  <main id="main" tabIndex={-1}>{route.id==='home'
   ? <Home onProgramDonate={donateTo}/>
   : <div className="page-content" key={route.path}><Breadcrumb route={route}/><PageContent route={route} onWatch={setVideo} onSupport={supportProgram} onProgramDonate={donateTo} giving={giving}/></div>}
  </main>
  {route.id==='home'&&<button className={'portal-quick'+(locale==='en'?' portal-quick-glossy':'')} type="button"
   aria-label={locale==='en'?'Quick Donation':t('Deeq degdeg ah')} onClick={()=>donateTo('Where most needed')}>
   <span className={locale==='en'?'portal-quick-graphic':'portal-quick-icon'} aria-hidden="true">
    <img src="/icons/charity/quick-donation-glossy.webp" width="1448" height="1086" alt=""/>
   </span>
   {locale!=='en'&&t('Deeq degdeg ah')}
  </button>}
  <SiteFooter/>
  <VideoDialog program={video} onClose={()=>setVideo(null)}/>
  <DonationDialog open={donation} onClose={()=>setDonation(false)} cause={cause} amount={amount} monthly={monthly} onMonthlyChange={setMonthly} onProgramChange={changeCause} onAmountChange={setAmount}/>
 </>;
}
