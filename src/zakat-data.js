export const zakatTopics = ['general','money','gold','silver','livestock','commerce','cattle','plantation','fitr'];

const islamweb = 'https://www.islamweb.net/en/';
export const fatwas = [
  ['general','Which assets are subject to Zakat?','Hanti noocee ah ayaa sakadu ku waajibtaa?','ما الأموال التي تجب فيها الزكاة؟',islamweb+'article/135564/holdings-subject-to-zakat'],
  ['money','How is the nisab calculated?','Sidee loo xisaabiyaa nisaabka?','كيف يُحسب النصاب؟',islamweb+'fatwa/90006/calculating-nisaab-for-zakat-by-an-international-standard'],
  ['gold','What is the nisab for gold?','Waa imisa nisaabka dahabku?','ما نصاب الذهب؟',islamweb+'fatwa/81355/gold-and-silver-in-calculating-nisab-for-zakah'],
  ['silver','Gold or silver for the cash nisab?','Nisaabka lacagta ma dahab baa mise qalin?','هل يُقدَّر نصاب النقود بالذهب أم الفضة؟',islamweb+'fatwa/81355/gold-and-silver-in-calculating-nisab-for-zakah'],
  ['commerce','How is Zakat on investments calculated?','Sidee loo xisaabiyaa sakada maalgashiga?','كيف تُحسب زكاة الاستثمارات؟',islamweb+'fatwa/88831/calculating-zakat-on-investment'],
  ['livestock','How is Zakat on grazing camels calculated?','Sidee loo xisaabiyaa sakada geela daaqa?','كيف تُحسب زكاة الإبل السائمة؟',islamweb+'fatwa/350716/zakaah-on-200-camels'],
  ['cattle','What if I raise cattle for trade?','Ka warran lo’da loo dhaqdo ganacsi?','ما حكم زكاة الأبقار المعدة للتجارة؟',islamweb+'fatwa/49543/zakah-on-cattle-raised-for-trade'],
  ['plantation','How does Zakat work on rented farmland?','Sidee loo bixiyaa sakada dalagga dhul kiro ah?','ما حكم زكاة الزروع في الأرض المستأجرة؟',islamweb+'fatwa/92224/Zakat-on-rented-agriculture-land'],
  ['fitr','When should Zakat al-Fitr be paid?','Goorma ayaa la bixiyaa sakada fidriga?','متى تُخرج زكاة الفطر؟','https://islamhouse.com/so/videos/898816/'],
];

export const livestockThresholds = { camels:5, cows:30, sheep:40 };

function animalGroups(count, smaller, larger) {
  let best = 0;
  let groups = [];
  for (let large = 0; large <= Math.floor(count / larger); large++) {
    const small = Math.floor((count - large * larger) / smaller);
    const covered = small * smaller + large * larger;
    if (covered > best) { best = covered; groups = []; }
    if (covered === best) groups.push([small, large]);
  }
  return groups;
}

const camelBrackets = [
  [91,2,'hiqqah'],[76,2,'labun'],[61,1,'jadhaa'],[46,1,'hiqqah'],[36,1,'labun'],[25,1,'makhad'],
];

export function livestockDue(type, count) {
  if (!Number.isInteger(count) || count < 0 || count > 100000 || !Object.hasOwn(livestockThresholds,type)) return null;
  if (count < livestockThresholds[type]) return [[]];
  if (type === 'sheep') return [[[count <= 120 ? 1 : count <= 200 ? 2 : Math.max(3, Math.floor(count / 100)), 'flock']]];
  if (type === 'cows') return animalGroups(count,30,40).map(([small,large]) => [[small,'tabi'],[large,'musinnah']]);
  if (count < 25) return [[[Math.floor(count / 5),'flock']]];
  if (count <= 120) {
    const [,quantity,animal] = camelBrackets.find(([minimum]) => count >= minimum);
    return [[[quantity,animal]]];
  }
  return animalGroups(count,40,50).map(([small,large]) => [[small,'labun'],[large,'hiqqah']]);
}
