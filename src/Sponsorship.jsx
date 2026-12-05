import React from 'react';
import {whatsappLink} from './donations.js';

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
  return (
    <section className="section sponsorship" aria-labelledby="sponsorship-title">
      <div className="sponsorship-grid">
        <div>
          <h1 id="sponsorship-title">Xarumaha Daryeelka Agoonta</h1>
          <p className="sponsorship-organization">Somali Charity (Cali Khadaab)</p>
          <p>Waxaan kugu boorinaynaa inaad ka qayb qaadato kafaala-qaadka agoonta.</p>

          <div className="sponsorship-packages" aria-label="Xulashooyinka kafaala-qaadka">
            {packages.map(({name, amount, services}) => (
              <article key={name}>
                <h2>{name}</h2>
                <p className="sponsorship-price"><strong>${amount}</strong><span> / bishii</span></p>
                <ul>{services.map(service => <li key={service}>{service === "Jiif" ? <span translate="no" className="notranslate">Jiif / <span lang="en">Sleep</span></span> : service}</li>)}</ul>
                <a
                  className="text-button"
                  href={whatsappLink('Salaan SCO, waxaan rabaa faahfaahin ku saabsan ' + name + ' ($' + amount + ' bishii).')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name + ': Faahfaahin ka hel WhatsApp'}
                >
                  Faahfaahin ka hel WhatsApp →
                </a>
              </article>
            ))}
          </div>

          <section className="sponsorship-accounts" aria-labelledby="sponsorship-payment-title">
            <h2 id="sponsorship-payment-title">Hababka lacag-bixinta</h2>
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
            <img src="/slides/graduates.jpg" alt="Arday ka qaybgalaya xafladda qalinjabinta ee SCO." />
            <figcaption>Xafladda qalinjabinta ardayda SCO</figcaption>
          </figure>
          <figure>
            <img src="/slides/eid-support.jpg" alt="Carruur kor u haya baqshadaha deeqda Ciidda." loading="lazy" />
            <figcaption>Qaybinta deeqaha Ciidda</figcaption>
          </figure>
          <a className="text-button" href="/sawirrada">Eeg sawirrada SCO →</a>
        </div>
      </div>
    </section>
  );
}
