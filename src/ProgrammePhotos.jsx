import React,{useState} from 'react';
import {useLanguage} from './Language.jsx';
import {ProjectImage} from './ProjectImage.jsx';

const waterPhotos=[
 {src:'/project-media/water-hose.jpg',position:'63% 48%',en:'An SCO team member guides a water hose at the water point.',so:'Xubin SCO ah ayaa tuubada biyaha ku hagaajinaya goobta biyaha.'},
 {src:'/project-media/water-point.jpg',position:'57% 55%',en:'A woman and an SCO team member stand beside water containers at the water point.',so:'Haweeney iyo xubin SCO ah ayaa ag taagan haamaha goobta biyaha.'}
];
const foodPhotos=[
 {src:'/project-media/food-packs-wide.jpg',position:'50% 63%',en:'Food parcels are laid out before distribution.',so:'Xirmooyin raashin ah ayaa loo diyaariyey qaybinta.'},
 {src:'/project-media/food-packs-close.jpg',position:'52% 58%',en:'Each parcel contains bags of staples and bottles of cooking oil.',so:'Xirmooyinka waxaa ku jira jawaano raashin ah iyo dhalooyin saliid ah.'}
];
const galleries={
 health:[{src:'/project-media/health-care.jpg',position:'50% 40%',en:'A healthcare worker attends to a child held by a caregiver.',so:'Shaqaale caafimaad ayaa daryeelaya ilmo ay qof weyni hayso.'}],
 housing:[{src:'/slides/orphanage/main-hall.jpg',position:'50% 40%',en:'An interior photo from the SCO facility gallery.',so:'Sawir gudaha xarunta ah oo ka mid ah kaydka SCO.'}],
 income:[{src:'/slides/food-packages.jpg',position:'50% 50%',en:'Food parcels prepared for SCO’s relief work.',so:'Xirmooyin raashin ah oo loo diyaariyey gurmadka SCO.'}],
 ceelasha:waterPhotos,
 waxbarashada:[{src:'/slides/graduates.jpg',position:'50% 34%',en:'Students gather at an SCO graduation ceremony.',so:'Arday ayaa isugu yimid xaflad qalin-jabin oo SCO ah.'}],
 raashinka:foodPhotos,
 gurmadka:[
  ...waterPhotos,
  {src:'/project-media/relief-field.jpg',position:'52% 35%',en:'A team works outdoors with buckets and shovels.',so:'Koox ayaa bannaanka ku shaqaynaysa baaldiyo iyo majarafado.'},
  ...foodPhotos
 ]
};

export function ProgrammePhotos({project,priority=false,sizes}){
 const {language,t}=useLanguage();
 const photos=galleries[project.slug]??[{src:project.image,position:'50% 40%',en:t(project.alt??project.title),so:t(project.alt??project.title)}];
 const [{index,previous},setSlide]=useState({index:0,previous:null});
 const photo=photos[index];
 const caption=photo[language];
 function move(delta){
  const animate=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setSlide(current=>({index:(current.index+delta+photos.length)%photos.length,previous:animate?current.index:null}));
 }
 return <figure className="programme-photos">
  <div className="programme-photo-frame">
   {previous!==null&&<div className="programme-photo-layer programme-photo-out" aria-hidden="true" style={{objectPosition:photos[previous].position}}>
    <ProjectImage src={photos[previous].src} alt="" sizes={sizes}/>
   </div>}
   <div key={photo.src} className={'programme-photo-layer'+(previous!==null?' programme-photo-in':'')} style={{objectPosition:photo.position}}
    onAnimationEnd={()=>setSlide(current=>current.index===index?{index,previous:null}:current)}>
    <ProjectImage src={photo.src} alt={caption} priority={priority&&index===0} sizes={sizes}/>
   </div>
   {photos.length>1&&<div className="programme-photo-controls">
    <button type="button" aria-label={t('Sawirka hore')} onClick={()=>move(-1)}>‹</button>
    <span aria-hidden="true">{index+1}/{photos.length}</span>
    <button type="button" aria-label={t('Sawirka xiga')} onClick={()=>move(1)}>›</button>
   </div>}
  </div>
  <figcaption aria-live="polite">{caption}</figcaption>
 </figure>;
}
