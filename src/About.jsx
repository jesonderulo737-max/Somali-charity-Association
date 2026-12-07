import React from 'react';
import {useLanguage} from './Language.jsx';
import {useContentSetting} from './PublishedContent.jsx';
import {ServiceAreas} from './ServiceAreas.jsx';
import {InstitutionalLinks} from './NgoPages.jsx';

export const organizationPurpose = {
  mission: 'Deeqaha aan helno ayaan qoysaska u baahan ku gaarsiinnaa biyo iyo cunto. Waxbarasho iyo daryeel ayaan ku siinnaa carruurta agoonta ah.',
  vision: 'Waxaan rabnaa in carruurta Soomaaliyeed ay helaan waxbarasho iyo daryeel, qoysaskooduna helaan biyo iyo cunto ku filan.',
};

export function About({page = false}) {
  const {t} = useLanguage();
  const serviceNote = useContentSetting('service-areas');
  const Heading = page ? 'h1' : 'h2';
  const ItemHeading = page ? 'h2' : 'h3';

  return (
    <>
      <section className="section about-sco" id="about" aria-labelledby="about-title">
        <div className="about-intro">
          <span className="eyebrow">{t('NAGU SAABSAN')}</span>
          <Heading id="about-title">{t('Himilada iyo aragtida SCO')}</Heading>
          <p>{t('Annaga oo ah Ururka Samafalka Soomaaliyeed (SCO), deeqaha bulshada ayaan ku taageernaa carruurta iyo qoysaska Soomaaliyeed.')}</p>
          <a className="text-button" href="/hawlaha">{t('Eeg hawlihii aan qabannay →')}</a>
        </div>
        <div className="purpose-grid">
          <article>
            <ItemHeading>{t('Himiladeenna')}</ItemHeading>
            <p>{t(organizationPurpose.mission)}</p>
          </article>
          <article>
            <ItemHeading>{t('Aragtideenna')}</ItemHeading>
            <p>{t(organizationPurpose.vision)}</p>
          </article>
        </div>
      </section>
      {page && <section className="section"><h2>{t('Annaga nagu saabsan')}</h2><InstitutionalLinks/></section>}
      {page && <ServiceAreas note={serviceNote}/>}
    </>
  );
}
