import React from 'react';
import {useLanguage} from './Language.jsx';
import {whatsappLink} from './donations.js';
import {orphanageName, orphanageSlides} from './orphanage-content.js';

const packages = [
  {
    name: 'Kafaala-qaad Guud',
    amount: 75,
    services: ['Waxbarasho', 'Jiif', 'Cunto', 'Caafimaad'],
  },
  {name: 'Kafaala-qaad Waxbarasho', amount: 25, services: ['Waxbarasho']},
];

const accounts = [
  {method: 'EVC / eDahab', number: '0616666744', recipient: 'Somali Charity'},
  {method: 'Salaam Bank', number: '35113140', recipient: 'Somali Charity Organization'},
];

export function Sponsorship() {
 const {t,language}=useLanguage();

  return (
    <section className="section sponsorship" aria-labelledby="sponsorship-title">
      <div className="sponsorship-grid">
        <div>
          <h1 id="sponsorship-title">{t("Xarumaha Daryeelka Agoonta")}</h1>
          <p className="sponsorship-organization">Somali Charity (Cali Khadaab)</p>
          <p>{t("Waxaan kugu boorinaynaa inaad ka qayb qaadato kafaala-qaadka agoonta.")}</p>

          <div className="sponsorship-packages" aria-label={t("Xulashooyinka kafaala-qaadka")}>
            {packages.map(({name, amount, services}) => (
              <article key={name}>
                <h2>{t(name)}</h2>
                <p className="sponsorship-price"><strong>${amount}</strong><span> {t("/ bishii")}</span></p>
                <ul>{services.map(service => <li key={service}>{t(service)}</li>)}</ul>
                <a
                  className="text-button"
                  href={whatsappLink(language === 'en'
                    ? 'Hello SCO, I’d like to learn about '+t(name)+' ($'+amount+' per month).'
                    : 'Salaan SCO, waxaan rabaa faahfaahin ku saabsan '+name+' ($'+amount+' bishii).')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(name)+': '+t('Faahfaahin ka hel WhatsApp')}
                >
                  {t("Faahfaahin ka hel WhatsApp →")}
                </a>
              </article>
            ))}
          </div>

          <section className="sponsorship-accounts" aria-labelledby="sponsorship-payment-title">
            <h2 id="sponsorship-payment-title">{t("Hababka lacag-bixinta")}</h2>
            <dl>
              {accounts.map(({method, number, recipient}) => (
                <div key={method}>
                  <dt>{method}</dt>
                  <dd><strong>{number}</strong><span>{recipient}</span></dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="sponsorship-photos">
          <figure>
            <img src="/slides/graduates.jpg" alt={t("Arday ka qaybgalaya xafladda qalinjabinta ee SCO.")} />
            <figcaption>{t("Xafladda qalinjabinta ardayda SCO")}</figcaption>
          </figure>
          <figure>
            <img src="/slides/eid-support.jpg" alt={t("Carruur kor u haya baqshadaha deeqda Ciidda.")} loading="lazy" />
            <figcaption>{t("Qaybinta deeqaha Ciidda")}</figcaption>
          </figure>
          <a className="text-button" href="/sawirrada">{t("Eeg sawirrada SCO →")}</a>
        </div>
      </div>
      <section className="orphanage-evidence" aria-labelledby="orphanage-evidence-title">
        <h2 id="orphanage-evidence-title">{t(orphanageName)}</h2>
        <p>{t("Daawo muuqaalka dhismaha xarunta ama fur sawirrada hoyga iyo goobaha waxbarashada.")}</p>
        <video
          controls
          playsInline
          preload="none"
          poster={orphanageSlides[0].image}
          aria-label={t("Fiidiyowga xarunta daryeelka agoonta")}
        >
          <source src="/videos/orphanage-centre.mp4" type="video/mp4" />
          <a href="/videos/orphanage-centre.mp4">{t("Fur fiidiyowga xarunta")}</a>
        </video>
        <details className="orphanage-gallery">
          <summary>{t("Eeg")} {orphanageSlides.length} {t("sawir oo xarunta ah")}</summary>
          <div className="orphanage-gallery-grid">
            {orphanageSlides.map(({id, image, alt, title}) => (
              <figure key={id}>
                <img src={image} alt={t(alt)} loading="lazy" />
                <figcaption>{t(title)}</figcaption>
              </figure>
            ))}
          </div>
        </details>
      </section>
    </section>
  );
}
