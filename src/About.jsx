import React from 'react';
import {useLanguage} from './Language.jsx';
export const organizationPurpose={
 mission:'Inaan isku xirno dadka sadaqaysta iyo bulshada u baahan taageerada, annagoo gaarsiinayna biyo, waxbarasho, cunto iyo daryeelka agoonta.',
 vision:'Bulsho Soomaaliyeed oo carruurteedu helaan waxbarasho iyo daryeel, qoysaskeeduna helaan biyo iyo cunto ku filan.'
};
export function About({page=false}){
 const {t}=useLanguage();
 const Heading=page?'h1':'h2',ItemHeading=page?'h2':'h3';return <section className="section about-sco" id="about" aria-labelledby="about-title"><div className="about-intro"><span className="eyebrow">{t("NAGU SAABSAN")}</span><Heading id="about-title">{t("Himiladeenna iyo aragtideenna")}</Heading><p>{t("Somali Charity Organization (SCO) waxay isu keentaa sadaqada bulshada iyo mashaariicda caawiya carruurta iyo qoysaska Soomaaliyeed.")}</p><a className="text-button" href="/hawlaha">{t("Eeg waxqabadkeenna →")}</a></div><div className="purpose-grid"><article><span className="purpose-label">{t("HIMILADEENNA")}</span><ItemHeading>{t("Taageero gaarta dadka u baahan.")}</ItemHeading><p>{organizationPurpose.mission}</p></article><article><span className="purpose-label">{t("ARAGTIDEENNA")}</span><ItemHeading>{t("Bulsho wadajir u horumarta.")}</ItemHeading><p>{organizationPurpose.vision}</p></article></div></section>}
