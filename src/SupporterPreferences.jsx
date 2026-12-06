import React, { useEffect, useState } from 'react';
import { useLanguage, LanguageToggle } from './Language.jsx';
import { supporterTopics } from './supporter-topics.js';
import { scoRequest } from './sco-api.js';

function linkFromLocation() {
  const params = new window.URLSearchParams(window.location.hash.slice(1));
  return { confirm: params.get('confirm'), manage: params.get('manage') };
}

export function SupporterPreferences() {
  const { language, setLanguage } = useLanguage();
  const [link, setLink] = useState(linkFromLocation);
  const [result, setResult] = useState(null);
  const [topics, setTopics] = useState([]);
  const [emailLanguage, setEmailLanguage] = useState('en');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const so = language === 'so';
  useEffect(() => {
    const fromLink = new window.URLSearchParams(window.location.search).get('lang');
    if (fromLink === 'en' || fromLink === 'so') setLanguage(fromLink);
  }, [setLanguage]);

  useEffect(() => {
    if (!link.manage) return;
    let active = true;
    scoRequest('preferences', { access: link.manage }).then(data => {
      if (!active) return;
      setTopics(data.topics);
      setEmailLanguage(data.language);
      setResult(data.status);
    }).catch(() => active && setNotice('error'));
    return () => { active = false; };
  }, [link.manage]);

  async function act(action) {
    setBusy(true);
    setNotice('');
    try {
      const data = await scoRequest(action, { access: link.manage || link.confirm, preferences: topics, language: emailLanguage });
      setTopics(data.topics);
      setEmailLanguage(data.language);
      setResult(data.status);
      if (data.access) {
        const url = new window.URL(window.location.href);
        url.hash = 'manage=' + data.access;
        window.history.replaceState(window.history.state, '', url);
        setLink({ confirm: null, manage: data.access });
      }
      setNotice(action === 'confirm' ? 'confirmed' : 'saved');
    } catch {
      setNotice('error');
    } finally {
      setBusy(false);
    }
  }

  const messages = {
    confirmed: so ? 'Waad xaqiijisay doorashooyinkaaga.' : 'Your email preferences are confirmed.',
    saved: so ? 'Doorashooyinkaaga waa la kaydiyey.' : 'Your preferences have been saved.',
    error: so ? 'Codsiga lama dhammaystirin. Haddii xiriirku dhacay, ka codso mid cusub bogga hore.' : 'We couldn’t complete that request. If the link has expired, request a new one on the homepage.',
  };

  return <main className="staff-shell supporter-settings" id="main">
    <div className="staff-top"><a className="brand" href="/"><img src="/sco-logo.jpeg" alt="" /><span>SCO</span></a><LanguageToggle /></div>
    <section className="staff-login">
      <h1>{so ? 'Doorashada iimayllada' : 'Email preferences'}</h1>
      {link.confirm && <><p>{so ? 'Xaqiiji inaad rabto iimayllada aad ka dooratay SCO.' : 'Confirm that you want to receive the SCO emails you selected.'}</p><button className="primary" type="button" disabled={busy} onClick={() => act('confirm')}>{so ? 'Xaqiiji' : 'Confirm my subscription'}</button></>}
      {link.manage && !result && !notice && <p role="status">{so ? 'Waa la soo wadaa…' : 'Loading your preferences…'}</p>}
      {result === 'confirmed' && <form onSubmit={event => { event.preventDefault(); act('change-preferences'); }}>
        <fieldset disabled={busy}>
          <label>{so ? 'Luqadda iimaylka' : 'Email language'}<select value={emailLanguage} onChange={event => setEmailLanguage(event.target.value)}><option value="en">English</option><option value="so">Soomaali</option></select></label>
          <div className="supporter-preferences">{supporterTopics.map(({ id, en, so: label }) => <label key={id}><input type="checkbox" checked={topics.includes(id)} onChange={event => setTopics(old => event.target.checked ? [...old, id] : old.filter(value => value !== id))} />{so ? label : en}</label>)}</div>
          <button className="primary" type="submit" disabled={!topics.length}>{so ? 'Kaydi doorashooyinka' : 'Save preferences'}</button>
          <button className="text-button" type="button" onClick={() => act('unsubscribe')}>{so ? 'Ka bax dhammaan iimayllada wararka' : 'Unsubscribe from all updates'}</button>
        </fieldset>
      </form>}
      {['unsubscribed', 'suppressed'].includes(result) && <p>{so ? 'Iimayllada wararka ee SCO waa lagaa joojiyey.' : 'You are unsubscribed from SCO updates.'}</p>}
      {notice && <p className="supporter-notice" role="status">{messages[notice]}</p>}
      <a className="text-button" href="/#supporters">{so ? 'Ku noqo bogga hore' : 'Back to the homepage'}</a>
    </section>
  </main>;
}
