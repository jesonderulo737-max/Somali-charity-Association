import React, {useState} from 'react';
import {zakatEstimate} from './calculations.js';

const copy = {
  so: {
    title: 'Qiyaasta sakada',
    language: 'English',
    intro: 'Geli saddexdan qaddar oo doollar Maraykan ah (USD).',
    fields: [
      ['Hantida la sakaynayo ($)', 'Isku dar qiimaha lacagta, kaydka iyo hantida kale ee sakadu ku waajibayso.'],
      ['Deynta laga jarayo ($)', 'Geli deynta la oggol yahay in laga jaro. Haddii aysan jirin, ka tag bannaan ama geli 0.'],
      ['Nisaabka hadda ($)', 'Nisaabku waa xadka ugu yar ee hantida sakadu ku waajibto. Geli qiimaha doollarka ee hadda jira.'],
    ],
    help: 'Sida loo xisaabiyo',
    rule: 'Deynta laga jari karo ayaa laga gooyaa hantida. Haddii inta soo hadhay ay gaadho ama ka badato nisaabka, sakada lagu qiyaasay waa 2.5% inta soo hadhay. Haddii ay ka yar tahay nisaabka, qiyaastu waa $0.00.',
    example: 'Tusaale',
    exampleNote: 'Tusaalahan, hantida waa $10,000, deynta laga jarayo waa $1,000, nisaabka la tusaaleeyayna waa $5,000.',
    note: 'Qiyaastani waxay khusaysaa sakada hantida marka shuruudaha sakada la buuxiyo, oo uu ka mid yahay sannadka dayaxeed halka uu khuseeyo. Nisaabka hadda iyo deynta aad ka jari karto ka xaqiiji qof aqoon u leh.',
    source: 'Faahfaahin ku saabsan nisaabka iyo sakada',
    result: 'Sakada la qiyaasay',
    empty: 'Qiyaastu way soo baxaysaa marka aad geliso hantida iyo nisaab sax ah.',
    remaining: 'Hantida ka hadhay deynta',
    below: 'Hantida kuu hadhay waxay ka yar tahay nisaabka aad gelisay.',
  },
  en: {
    title: 'Zakat calculator',
    language: 'Soomaali',
    intro: 'Enter these three amounts in US dollars (USD).',
    fields: [
      ['Zakatable assets ($)', 'Add up the value of cash, savings, and other assets subject to Zakat.'],
      ['Deductible debts ($)', 'Enter the debts you can deduct. Leave this blank or enter 0 if you have none.'],
      ['Current nisab ($)', 'Nisab is the minimum wealth threshold for Zakat. Enter its current value in dollars.'],
    ],
    help: 'How it works',
    rule: 'The calculator subtracts deductible debts from your assets. If the amount left reaches the nisab, it estimates Zakat at 2.5% of that amount. Below the nisab, the estimate is $0.00.',
    example: 'Example',
    exampleNote: 'Suppose your assets are $10,000, your deductible debts are $1,000, and the nisab for this example is $5,000.',
    note: 'This estimate is for Zakat on wealth when the applicable conditions are met, including the lunar-year requirement where it applies. Confirm the current nisab and which debts you can deduct with a qualified adviser.',
    source: 'Read more about nisab and Zakat',
    result: 'Estimated Zakat',
    empty: 'The estimate appears once you enter your assets and a valid nisab.',
    remaining: 'Assets after deducting debts',
    below: 'Your remaining assets are below the nisab you entered.',
  },
};

const usd = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});

export function Zakat() {
  const [language, setLanguage] = useState('so');
  const [assets, setAssets] = useState('');
  const [debts, setDebts] = useState('');
  const [threshold, setThreshold] = useState('');
  const text = copy[language];
  const estimate = zakatEstimate(assets, debts, threshold);
  const netAssets = Math.max(0, Number(assets) - Number(debts || 0));
  const fields = [
    {id: 'zakat-assets', value: assets, change: setAssets, min: 0},
    {id: 'zakat-debts', value: debts, change: setDebts, min: 0},
    {id: 'zakat-nisab', value: threshold, change: setThreshold, min: 0.01},
  ];

  return (
    <section className="zakat section" id="zakat" lang={language} translate="no">
      <div>
        <button
          type="button"
          className="copy-button zakat-language"
          lang={language === 'so' ? 'en' : 'so'}
          onClick={() => setLanguage(language === 'so' ? 'en' : 'so')}
        >
          {text.language}
        </button>
        <h1>{text.title}</h1>
        <p>{text.intro}</p>
        <div className="zakat-guide">
          <h2>{text.help}</h2>
          <p>{text.rule}</p>
          <h3>{text.example}</h3>
          <p>{text.exampleNote}</p>
          <p className="zakat-example">
            <span>$10,000 − $1,000 = $9,000</span>
            <strong>$9,000 × 2.5% = $225</strong>
          </p>
        </div>
        <small>{text.note}</small>
        <a className="text-button zakat-source" href="https://islamic-relief.org/zakat-calculator/">{text.source} →</a>
      </div>
      <form onSubmit={event => event.preventDefault()}>
        {fields.map(({id, value, change, min}, index) => (
          <div className="zakat-field" key={id}>
            <label htmlFor={id}>{text.fields[index][0]}</label>
            <p id={id + '-hint'}>{text.fields[index][1]}</p>
            <input
              id={id}
              aria-describedby={id + '-hint'}
              type="number"
              min={min}
              step="0.01"
              value={value}
              onChange={event => change(event.target.value)}
            />
          </div>
        ))}
        <div aria-live="polite" aria-atomic="true">
          <div className="estimate">
            <span>{text.result}</span>
            <strong>{estimate === null ? '—' : usd.format(estimate)}</strong>
          </div>
          {estimate === null ? (
            <p className="zakat-result-note">{text.empty}</p>
          ) : (
            <div className="zakat-result-note">
              <p>{text.remaining} <strong>{usd.format(netAssets)}</strong></p>
              {netAssets < Number(threshold) && <p>{text.below}</p>}
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
