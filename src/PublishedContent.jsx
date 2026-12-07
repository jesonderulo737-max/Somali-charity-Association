import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLanguage } from './Language.jsx';
import { articlePath } from './routes.js';

const initial = { news: [], projects: [], settings: [], media: [], loading: true, contentAvailable: null };
const ContentContext = createContext(initial);

export function PublishedContentProvider({ children }) {
  const [content, setContent] = useState(initial);
  useEffect(() => {
    const controller = new window.AbortController();
    window.fetch('/api/sco?action=content', { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('content unavailable');
      return response.json();
    }).then(data => {
      if (!controller.signal.aborted) setContent({ ...initial, ...data, loading: false });
    }).catch(() => {
      if (!controller.signal.aborted) setContent({ ...initial, loading: false, contentAvailable: false });
    });
    return () => controller.abort();
  }, []);
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export const usePublishedContent = () => useContext(ContentContext);

export function useContentSetting(key) {
  const { language } = useLanguage();
  return usePublishedContent().settings.find(item => item.key === key)?.['value_' + language];
}

export function PublishedNewsCard({ record, heading: Heading = 'h2' }) {
  const { language, t } = useLanguage();
  const text = record['body_' + language].split(/\n\s*\n/)[0];
  const path = articlePath(record.slug);
  return <article className="published-content-card"><div className="news-card-copy"><Heading><a href={path}>{record['title_' + language]}</a></Heading>
    <p>{text.length > 167 ? text.slice(0, 165).trim() + '…' : text}</p><a className="text-button" href={path}>{t('Akhri warkan →')}</a>
  </div></article>;
}

export function PublishedNewsArticle({ slug }) {
  const { news, loading, contentAvailable } = usePublishedContent();
  const { language, t } = useLanguage();
  const record = news.find(entry => entry.slug === slug);
  if (loading) return <section className="section" role="status">{language === 'so' ? 'Warka waa la soo wadaa…' : 'Loading article…'}</section>;
  if (!record && contentAvailable === false) return <section className="section" role="status"><h1>{language === 'so' ? 'Warkan hadda lama heli karo.' : 'This article is temporarily unavailable.'}</h1><a className="text-button" href="/wararka">{t('← Ku noqo wararka')}</a></section>;
  if (!record) return <section className="section not-found"><h1>{t('Boggan lama helin.')}</h1><a className="text-button" href="/wararka">{t('← Ku noqo wararka')}</a></section>;
  return <article className="section news-article-page"><div className="article-heading"><h1>{record['title_' + language]}</h1></div>
    <div className="news-article-body">{record['body_' + language].split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
    <a className="article-return text-button" href="/wararka">{t('← Ku noqo wararka')}</a>
  </article>;
}

export function PublishedProjects() {
  const { projects, media } = usePublishedContent();
  const { language } = useLanguage();
  if (!projects.length) return null;
  return <section className="section" aria-labelledby="published-projects"><h2 id="published-projects">{language === 'so' ? 'Wararka mashaariicda' : 'Project updates'}</h2>
    <div className="news-grid">{projects.map(project => <article className="published-content-card" key={project.slug}>
      {media.filter(item => item.slug === project.slug).map(item => item.kind === 'photo'
        ? <img className="published-media" key={item.path} src={item.path} alt={item['alt_' + language]} loading="lazy" />
        : <video className="published-media" key={item.path} src={item.path} preload="none" controls playsInline aria-label={item['alt_' + language]} />)}
      <div className="news-card-copy"><h3>{project['title_' + language]}</h3><p className="published-body">{project['body_' + language]}</p></div>
    </article>)}</div>
  </section>;
}
