// Progressive enhancement: no content is hidden while waiting for JavaScript.
const targets = [
 '#main .portal-periodic', '#main .portal-explorer > .portal-heading', '#main .portal-field',
 '#main .ngo-purpose-band article', '#main .evidence-overview', '#main .service-areas > h2',
 '#main .home-engagement .section-heading', '#main .home-news .section-heading',
 '#main .section-heading', '#main .sco-intro > div',
 '#main .evidence-heading', '#main .evidence-stat', '#main .financial-transparency-inner', '#main .donor-questions details', '#main .sco-cause', '#main .sco-impact > div', '#main .home-engagement li',
 '#main .news-grid article', '#main .program-grid article', '#main .school-grid figure',
 '#main .purpose-grid article', '#main .service-atlas', '#main .activity-cards article',
 '#main .graduate-feature', '#main .graduate-cohorts article',
 '#main .sponsorship-packages article', '#main .sponsorship-accounts',
 '#main .sponsorship-photos figure', '#main .orphanage-evidence',
 '#main .zakat-guide', '#main .contact-details > div', '#main .sco-final-cta > div',
 '.site-footer > div'
].join(', ');

export function scrollFraction(scrollY, scrollHeight, viewportHeight) {
 const distance = scrollHeight - viewportHeight;
 return distance > 0 ? Math.max(0, Math.min(1, scrollY / distance)) : 0;
}

export function revealDelay(index) {
 return Math.min(Math.max(index, 0), 3) * 65;
}

export function installSiteMotion(root, progress, browser = window) {
 if (!root) return () => {};
 const media = browser.matchMedia('(prefers-reduced-motion: reduce)');
 const documentElement = browser.document.documentElement;
 let observer, mutations, frame = null, seen = new WeakSet();
 const animated = new Set();
 let disposed = false;

 function updateProgress() {
  frame = null;
  if (progress) progress.style.transform = 'scaleX(' +
   scrollFraction(browser.scrollY, documentElement.scrollHeight, browser.innerHeight) + ')';
 }
 function queueProgress() {
  if (frame === null) frame = browser.requestAnimationFrame(updateProgress);
 }
 function scan() {
  if (!observer || media.matches || disposed) return;
  root.querySelectorAll(targets).forEach(element => {
   if (seen.has(element)) return;
   seen.add(element);
   // Already visible elements stay fully visible on navigation and back/forward.
   const rect = element.getBoundingClientRect();
   if (rect.top >= browser.innerHeight - 12) observer.observe(element);
  });
 }
 function stopReveals() {
  observer?.disconnect();
  mutations?.disconnect();
  observer = undefined;
  mutations = undefined;
  animated.forEach(element => {
   element.classList.remove('sco-reveal-in');
   element.style.removeProperty('--sco-reveal-delay');
  });
  animated.clear();
 }
 function startReveals() {
  stopReveals();
  seen = new WeakSet();
  if (media.matches || !browser.IntersectionObserver || disposed) return;
  observer = new browser.IntersectionObserver(entries => {
   const visible = entries.filter(entry => entry.isIntersecting);
   visible.forEach((entry, index) => {
    const element = entry.target;
    observer?.unobserve(element);
    if (media.matches || disposed || element.contains(browser.document.activeElement)) return;
    element.style.setProperty('--sco-reveal-delay', revealDelay(index) + 'ms');
    element.classList.add('sco-reveal-in');
    animated.add(element);
   });
  }, {threshold: 0.01, rootMargin: '0px 0px -5% 0px'});
  scan();
  // Covers cards inserted by filters and other dynamic React content.
  if (browser.MutationObserver) {
   mutations = new browser.MutationObserver(() => { scan(); queueProgress(); });
   mutations.observe(root, {childList: true, subtree: true});
  }
 }
 const onMotionChange = () => { startReveals(); queueProgress(); };
 browser.addEventListener('scroll', queueProgress, {passive: true});
 browser.addEventListener('resize', queueProgress, {passive: true});
 root.addEventListener('load', queueProgress, true);
 media.addEventListener?.('change', onMotionChange);
 if (!media.addEventListener) media.addListener?.(onMotionChange);
 startReveals();
 updateProgress();
 return () => {
  disposed = true;
  stopReveals();
  if (frame !== null) browser.cancelAnimationFrame(frame);
  browser.removeEventListener('scroll', queueProgress);
  browser.removeEventListener('resize', queueProgress);
  root.removeEventListener('load', queueProgress, true);
  media.removeEventListener?.('change', onMotionChange);
  if (!media.removeEventListener) media.removeListener?.(onMotionChange);
 };
}
