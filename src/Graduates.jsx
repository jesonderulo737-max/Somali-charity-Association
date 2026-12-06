import React from 'react';
import {useLanguage} from './Language.jsx';
// Aggregate-only public outcomes. Individual names are intentionally not imported into the frontend.
const cohorts=[{year:2025,count:20,label:'Dufcadda 1aad'},{year:2026,count:20,label:'Dufcadda 2aad'}];
export function Graduates({page=false}){
 const {t}=useLanguage();
 const Heading=page?'h1':'h2';
 return <section className="section graduates" id="graduates" aria-labelledby="graduates-title">
  <div className="section-heading"><div><span className="eyebrow">{t("WAXBARASHADA")}</span><Heading id="graduates-title">{t("Natiijooyinka waxbarashada")}</Heading></div><p>{t("Labada dufcadood waxaa ka qalin-jabiyey 40 arday.")}</p></div>
  <div className="graduate-feature"><img src="/slides/graduates.jpg" alt={t("Xafladda qalinjabinta ardayda SCO")} loading="lazy"/><div><span className="eyebrow">{t("Xogta guud ee waxbarashada")}</span><strong>40</strong><h2>{t("arday oo qalin-jabisay")}</h2><p>{t("Deeqaha aad bixiseen ayaa ardayda ka caawiyey inay waxbarashadooda dhammaystaan.")}</p><a className="primary" href="/kafaala-qaadka">{t("Kafaala-qaadka agoonta")}</a></div></div>
  <div className="graduate-cohorts">{cohorts.map(c=><article key={c.year}><span className="eyebrow">{t(c.label)}</span><h2>{c.year}</h2><strong>{c.count}</strong><p>{t("arday oo qalin-jabisay")}</p></article>)}</div>
  <p className="source-footnote">{t("Magacyada ardayda halkan laguma soo bandhigo si loo ilaaliyo asturnaantooda.")}</p>
 </section>;
}
