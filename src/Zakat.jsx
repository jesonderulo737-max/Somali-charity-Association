import React, {useState} from 'react';
import {useLanguage} from './Language.jsx';
import {zakatEstimate} from './calculations.js';

const copy = {
  so: {
    title: 'Xisaabiyaha sakada',
    intro: 'Ku qor qaddarrada doollarka Maraykanka (USD).',
    fields: [
      ['Hantida sakadu ku waajibto ($)', 'Isku dar lacagta kuu taal, kaydkaaga iyo qiimaha hantida kale ee aad sakada ka bixinayso.'],
      ['Deynta aad ka jari karto ($)', 'Geli deynta lagaa oggol yahay inaad hantida ka jarto. Haddii aadan lahayn deyn aad jari karto, geli 0 ama meesha ka tag.'],
      ['Nisaabka hadda ($)', 'Nisaabku waa qaddarka ugu yar ee ay hantidaadu gaadho si ay sako kuugu waajibto. Geli qiimaha nisaabka maanta oo doollar ah.'],
    ],
    help: 'Sida xisaabtu u shaqayso',
    rule: 'Marka hore, deynta la jari karo ka jar hantidaada. Haddii hantida kuu hadhay ay gaadho nisaabka ama ka badato, sakadu waa 2.5% inta kuu hadhay. Haddii inta kuu hadhay ay ka yar tahay nisaabka, qiyaastu waa $0.00.',
    example: 'Tusaale',
    exampleNote: 'Ka soo qaad in hantidaadu tahay $10,000, deynta aad jari karto tahay $1,000, nisaabka tusaalahanina yahay $5,000.',
    note: 'Xisaabtani waxay qiyaasaysaa sakada hantida marka shuruudaheedu buuxsamaan. Waxa ka mid ah in hantida qaarkeed uu sannad Hijri ahi u buuxsamo. Qof aqoon u leh sakada ka hubi nisaabka hadda iyo deynta aad jari karto.',
    source: 'Wax badan ka akhri nisaabka iyo sakada',
    result: 'Qiyaasta sakada',
    empty: 'Qiyaasta waxaad arki doontaa marka aad geliso hantidaada iyo nisaab sax ah.',
    remaining: 'Hantida kuu hadhay marka deynta laga jaro',
    below: 'Hantida kuu hadhay way ka yar tahay nisaabka aad gelisay.',
  },
  en: {
    title: 'Zakat calculator',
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
  const {language} = useLanguage();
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
