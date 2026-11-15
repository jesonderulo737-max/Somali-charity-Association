import React,{useState} from 'react';
import {zakatEstimate} from './calculations.js';
import {somaliValidation,clearValidation} from './localization.js';
export function Zakat(){
 const [assets,setAssets]=useState(''),[debts,setDebts]=useState(''),[threshold,setThreshold]=useState('');
 const estimate=zakatEstimate(assets,debts,threshold);
 return <section className="zakat section" id="zakat"><div><span className="eyebrow">SAKADA</span><h1>Qiyaasta sakada</h1><p>Geli hantida sakadu ku waajibayso, deynta laga jarayo iyo xadka nisaabka ee hadda, oo doollar ah.</p><small>Qiyaastan 2.5% waxay ku salaysan tahay in hantida uu ka soo wareegay sannad dayaxeed. Shuruudaha sakada iyo nisaabka hadda jira ka xaqiiji qof aqoon u leh. Sakada Fidrigu waa waajib gaar ah.</small></div><form onSubmit={e=>e.preventDefault()} onInvalid={somaliValidation} onInput={clearValidation}><label>Hantida sakadu ku waajibayso ($)<input type="number" min="0" step="0.01" value={assets} onChange={e=>setAssets(e.target.value)} placeholder="0.00"/></label><label>Deynta laga jarayo ($)<input type="number" min="0" step="0.01" value={debts} onChange={e=>setDebts(e.target.value)} placeholder="0.00"/></label><label>Xadka nisaabka hadda ($)<input type="number" min="0.01" step="0.01" value={threshold} onChange={e=>setThreshold(e.target.value)} placeholder="Geli xadka nisaabka hadda"/></label><div className="estimate" aria-live="polite"><span>Sakada la qiyaasay</span><strong>{estimate===null?'—':estimate.toLocaleString('en-US',{style:'currency',currency:'USD'})}</strong></div></form></section>;
}
