import React from 'react';
import {useLanguage} from './Language.jsx';
import {inquiryLabel,localeIndex} from './navigation-content.js';
import {whatsappLink} from './donations.js';
export const facebook='https://www.facebook.com/somali.charity1/';
export const youtube='https://www.youtube.com/@AliKhadaab1/videos';
export const visitAddress = 'Ceelasha biyaha, Qoor suul';
export function Contact({page=false}){
 const {t,locale}=useLanguage();
 const topic=page&&inquiryLabel(new window.URLSearchParams(window.location.search).get('topic'),locale);
 const index=localeIndex(locale);
 const subject=['SCO inquiry','Su’aal ku socota SCO','استفسار للمنظمة'][index];
 const greeting=['Hello SCO, I would like to ask about','Asc SCO, waxaan rabaa inaan wax ka weydiiyo','السلام عليكم، أود الاستفسار عن'][index];
 const inquiry=topic&&greeting+' '+topic+'.';
 const Heading=page?'h1':'h2';return <section className="section contact" id="contact"><div><span className="eyebrow">{t("URURKA SAMAFALKA SOOMAALIYEED")}</span><Heading>{t("La xiriir SCO")}</Heading><p>{t("Xarunteennu waxay ku taallaa Muqdisho.")}</p>{topic&&<div className="contact-inquiry"><h2>{topic}</h2><p>{['Contact SCO to ask what support or giving options are available for this topic.','La xiriir SCO si aad u ogaato taageerada ama hababka deeq-bixinta ee arrintan.','تواصل مع المنظمة للاستفسار عن خيارات الدعم أو التبرع المتاحة لهذا الموضوع.'][index]}</p><a className="primary" href={whatsappLink(inquiry)}>WhatsApp</a> <a className="text-button" href={'mailto:info@charity.so?subject='+encodeURIComponent(subject+' · '+topic)+'&body='+encodeURIComponent(inquiry)}>{t('Iimayl')}</a></div>}</div><div className="contact-details"><div><span>{t("Nagu soo booqo")}</span><strong lang="so" translate="no" className="notranslate">{visitAddress}</strong></div><div><span>{t("Iimayl")}</span><a href="mailto:info@charity.so">info@charity.so</a></div><div><span>{t("Taleefan")}</span><a href="tel:+252616666744">61 6666744</a></div><div><span>{t("Goobaha aan ka shaqayno")}</span><a href="/nagu-saabsan#goobaha">{t("Ka eeg khariidadda →")}</a></div><p><a href={facebook+'about'} target="_blank" rel="noopener noreferrer">{t("Xogta xiriirka ka eeg Facebook →")}</a></p></div></section>}
export function SocialLinks(){
 const {t}=useLanguage();
 return <><a href={facebook} target="_blank" rel="noopener noreferrer">Facebook</a><a href={youtube} target="_blank" rel="noopener noreferrer">YouTube</a><a href="/xiriir">{t("Nala soo xiriir")}</a></>}
