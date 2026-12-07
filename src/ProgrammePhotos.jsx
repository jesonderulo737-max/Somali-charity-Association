import React,{useEffect,useRef,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {ProjectImage} from './ProjectImage.jsx';

const waterPhotos=[
 {src:'/project-media/water-hose.jpg',position:'63% 48%',en:'An SCO team member guides a water hose at the water point.',so:'Xubin SCO ah ayaa tuubada biyaha ku hagaajinaya goobta biyaha.'},
 {src:'/project-media/water-point.jpg',position:'57% 55%',en:'A woman and an SCO team member stand beside water containers at the water point.',so:'Haweeney iyo xubin SCO ah ayaa ag taagan haamaha goobta biyaha.'},
 {src:'/campaigns/water-project.jpg',position:'55% 50%',en:'A tanker used for SCO water relief.',so:'Booyad loo adeegsado gurmadka biyaha ee SCO.'}
];
const foodPhotos=[
 {src:'/project-media/food-packs-wide.jpg',position:'50% 63%',en:'Food parcels are laid out before distribution.',so:'Xirmooyin raashin ah ayaa loo diyaariyey qaybinta.'},
 {src:'/project-media/food-packs-close.jpg',position:'52% 58%',en:'Each parcel contains bags of staples and bottles of cooking oil.',so:'Xirmooyinka waxaa ku jira jawaano raashin ah iyo dhalooyin saliid ah.'},
 {src:'/slides/food-packages.jpg',position:'50% 55%',en:'More SCO food parcels arranged for distribution.',so:'Xirmooyin kale oo SCO u diyaarisay qaybinta.'}
];
const galleries={
 health:[{src:'/project-media/health-care.jpg',position:'50% 40%',en:'A healthcare worker attends to a child held by a caregiver.',so:'Shaqaale caafimaad ayaa daryeelaya ilmo ay qof weyni hayso.'}],
 housing:[{src:'/slides/orphanage/housing-corridor.jpg',position:'50% 45%',en:'A hallway connecting rooms in the SCO orphan care centre.',so:'Marin isku xira qolalka xarunta daryeelka agoonta ee SCO.'}],
 income:[
  {src:'/project-media/livelihood-tailor.jpg',position:'50% 44%',en:'A tailor at Hamar Weyne market, Mogadishu. Archival photo, 2013.',so:'Dawaarle jooga suuqa Xamar Weyne, Muqdisho. Sawir kayd ah, 2013.',source:'https://commons.wikimedia.org/wiki/File:2013_08_05_Mogadishu_Life_Economy_009_(9457510122).jpg'},
  {src:'/project-media/livelihood-market.jpg',position:'50% 45%',en:'A produce vendor at Hamar Weyne market, Mogadishu. Archival photo, 2013.',so:'Iibiye khudaar ah oo jooga suuqa Xamar Weyne, Muqdisho. Sawir kayd ah, 2013.',source:'https://commons.wikimedia.org/wiki/File:2013_08_05_Mogadishu_Life_Economy_011_(9457508956).jpg'}
 ],
 ceelasha:waterPhotos,
 waxbarashada:[
  {src:'/project-media/education-classroom.jpg',position:'50% 45%',en:'Students sit together at an SCO education activity.',so:'Arday ayaa wada fadhiya hawl waxbarasho oo SCO ah.'},
  {src:'/project-media/education-reading.jpg',position:'50% 62%',fit:'contain',en:'A student reads an Arabic textbook with classmates nearby.',so:'Ardayad ayaa akhrinaysa buug Carabi ah, arday kalena way ag fadhiyaan.'},
  {src:'/slides/graduates.jpg',position:'50% 34%',en:'Students gather at an SCO graduation ceremony.',so:'Arday ayaa isugu yimid xaflad qalin-jabin oo SCO ah.'},
  {src:'/slides/orphanage/interior-room.jpg',position:'50% 44%',en:'An education room at the SCO care centre.',so:'Qol waxbarasho oo ku yaal xarunta daryeelka SCO.'}
 ],
 raashinka:foodPhotos,
 gurmadka:[
  ...waterPhotos,
  {src:'/project-media/relief-field.jpg',position:'52% 35%',en:'A team works outdoors with buckets and shovels.',so:'Koox ayaa bannaanka ku shaqaynaysa baaldiyo iyo majarafado.'},
  ...foodPhotos
 ]
};
const arabicCaptions={
 '/project-media/water-hose.jpg':'أحد أعضاء فريق المنظمة يوجه خرطوم المياه عند نقطة التوزيع.',
 '/project-media/water-point.jpg':'امرأة وأحد أعضاء فريق المنظمة بجانب أوعية المياه عند نقطة التوزيع.',
 '/campaigns/water-project.jpg':'صهريج تستخدمه المنظمة في الإغاثة بالمياه.',
 '/project-media/food-packs-wide.jpg':'طرود غذائية مرتبة استعداداً للتوزيع.',
 '/project-media/food-packs-close.jpg':'طرود تضم أكياس مواد غذائية أساسية وزيت الطهي.',
 '/slides/food-packages.jpg':'طرود غذائية أعدتها المنظمة للتوزيع.',
 '/project-media/health-care.jpg':'عامل صحي يقدم الرعاية لطفل يحمله أحد مقدمي الرعاية.',
 '/slides/orphanage/housing-corridor.jpg':'ممر يربط الغرف في مركز رعاية الأيتام.',
 '/slides/orphanage/interior-room.jpg':'غرفة للتعليم في مركز الرعاية التابع للمنظمة.',
 '/slides/graduates.jpg':'طلاب في حفل تخرج نظمته منظمة الصومال الخيرية.',
 '/project-media/education-classroom.jpg':'طلاب يجلسون معاً في نشاط تعليمي للمنظمة.',
 '/project-media/education-reading.jpg':'طالبة تقرأ كتاباً باللغة العربية وبجوارها زميلاتها.',
 '/project-media/livelihood-tailor.jpg':'خياط في سوق حمر وين بمقديشو. صورة أرشيفية عام 2013.',
 '/project-media/livelihood-market.jpg':'بائع خضروات في سوق حمر وين بمقديشو. صورة أرشيفية عام 2013.',
 '/project-media/relief-field.jpg':'فريق يعمل في الهواء الطلق باستخدام الدلاء والمجارف.'
};

export function ProgrammePhotos({project,priority=false,sizes}){
 const {language,locale,t}=useLanguage();
 const photos=galleries[project.slug]??[{src:project.image,position:'50% 40%',en:t(project.alt??project.title),so:t(project.alt??project.title)}];
 const [{index,previous},setSlide]=useState({index:0,previous:null});
 const frame=useRef(null);
 const [interacting,setInteracting]=useState(false);
 const [visible,setVisible]=useState(false);
 const [canAnimate,setCanAnimate]=useState(false);
 useEffect(()=>{
  if(photos.length<2||!window.IntersectionObserver)return;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setCanAnimate(!media.matches&&!document.hidden);
  const observer=new window.IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.35});
  observer.observe(frame.current);
  media.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  update();
  return ()=>{
   observer.disconnect();
   media.removeEventListener('change',update);
   document.removeEventListener('visibilitychange',update);
  };
 },[photos.length]);
 useEffect(()=>{
  if(!visible||!canAnimate||interacting||photos.length<2)return;
  const timer=window.setTimeout(()=>{
   setSlide(current=>({index:(current.index+1)%photos.length,previous:current.index}));
  },5500);
  return ()=>window.clearTimeout(timer);
 },[index,visible,canAnimate,interacting,photos.length]);
 const photo=photos[index];
 const caption=locale==='ar'?(arabicCaptions[photo.src]??photo[language]):photo[language];
 return <figure className="programme-photos">
 <div className="programme-photo-frame" ref={frame} onPointerEnter={()=>setInteracting(true)} onPointerLeave={()=>setInteracting(false)}>
   {previous!==null&&<div className="programme-photo-layer programme-photo-out" aria-hidden="true" style={{objectPosition:photos[previous].position,'--programme-photo-fit':photos[previous].fit}}>
    <ProjectImage src={photos[previous].src} alt="" sizes={sizes}/>
   </div>}
   <div key={photo.src} className={'programme-photo-layer'+(previous!==null?' programme-photo-in':'')} style={{objectPosition:photo.position,'--programme-photo-fit':photo.fit}}
    onAnimationEnd={()=>setSlide(current=>current.index===index?{index,previous:null}:current)}>
    <ProjectImage src={photo.src} alt={caption} priority={priority&&index===0} sizes={sizes}/>
   </div>
  </div>
  <figcaption>{caption}{photo.source&&<> <a href={photo.source} target="_blank" rel="noreferrer">Stuart Price / AU–UN IST · CC0</a></>}</figcaption>
 </figure>;
}
