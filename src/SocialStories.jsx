import React from 'react';
import {useLanguage} from './Language.jsx';
export const facebook='https://www.facebook.com/somali.charity1/';
export const youtube='https://www.youtube.com/@AliKhadaab1/videos';
export const visitAddress = 'Ceelasha biyaha, Qoor suul';
export function Contact({page=false}){
 const {t}=useLanguage();
 const Heading=page?'h1':'h2';return <section className="section contact" id="contact"><div><span className="eyebrow">{t("URURKA SAMAFALKA SOOMAALIYEED")}</span><Heading>{t("La xiriir SCO")}</Heading><p>{t("Xarunteennu waxay ku taallaa Muqdisho.")}</p></div><div className="contact-details"><div><span>{t("Nagu soo booqo")}</span><strong lang="so" translate="no" className="notranslate">{visitAddress}</strong></div><div><span>{t("Iimayl")}</span><a href="mailto:info@charity.so">info@charity.so</a></div><div><span>{t("Taleefan")}</span><a href="tel:+252616666744">61 6666744</a></div><div><span>{t("Goobaha aan ka shaqayno")}</span><a href="/nagu-saabsan#goobaha">{t("Ka eeg khariidadda →")}</a></div><p><a href={facebook+'about'} target="_blank" rel="noopener noreferrer">{t("Xogta xiriirka ka eeg Facebook →")}</a></p></div></section>}
export function SocialLinks(){
 const {t}=useLanguage();
 return <><a href={facebook} target="_blank" rel="noopener noreferrer">Facebook</a><a href={youtube} target="_blank" rel="noopener noreferrer">YouTube</a><a href="/xiriir">{t("Nala soo xiriir")}</a></>}
