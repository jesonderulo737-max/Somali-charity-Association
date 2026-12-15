import {slides} from './hero-content.js';
// SCO-provided figures, not independently audited. Preserve the distinct counting units.
const education=slides.find(item=>item.id==='education');
const food=slides.find(item=>item.id==='food-packages');
const ramadan=slides.find(item=>item.id==='team-group');
export const impactMetrics=[
 {id:'education-eid',value:education.figure,label:education.unit,scope:'Waxbarashada iyo taageerada Ciidda',href:'/hawlaha'},
 {id:'food',value:food.figure,label:food.unit,scope:'Quudinta qoysaska',href:'/hawlaha'},
 {id:'iftar',value:ramadan.figure,label:'qaybood oo cunto iyo afur ah',scope:'Lix goobood oo afur iyo biyo lagu qaybiyey.',href:'/wararka/ramadan-iftar'},
 {id:'graduates',value:'2,000+',label:'arday agoon ah oo qalin-jabisay',scope:'40 arday ayaa helay deeq waxbarasho.',href:'/ardayda'}
];
export const impactNotes=[
 'Muddada labada tiro ee waxbarashada iyo quudinta weli lama qeexin; lama xaqiijin inay yihiin dad ama qoysas aan ku celcelis lahayn.',
 'Tirada afurku waa qaybaha cuntada, ma aha tirada dadka. Tirooyinkan lama isku dari karo.'
];
export const donorQuestions=[
 ['Sideen sadaqo u bixiyaa?','Dooro mashruuca iyo qaddarka, kadib raac tilmaamaha adeegga lacagta aad isticmaasho. Hubi qaataha iyo qaddarka ka hor intaadan dirin.'],
 ['Sideen ku ogaan karaa in deeqdaydu gaartay SCO?','Markaad dirto deeqda, waxaad WhatsApp ugu soo gudbin kartaa faahfaahinta wareejinta si SCO u hubiso. Farriinta aad dirtay keligood ma aha xaqiijin lacag-bixin.'],
 ['Ma bixin karaa sadaqo bil kasta?','Waxaad dooran kartaa deeq bille ah oo aad adigu dirto. Xusuusinta iimaylku ma aha oggolaansho lacag si toos ah looga jaro akoonkaaga.'],
 ['Ma isticmaali karaa kaarka Visa ama Mastercard?','Lacag-bixinta kaarka caalamiga ah weli lama hawlgelin. Adeegga waxaa la furayaa marka SCO hesho oggolaanshaha adeeg-bixiyaha lacag-bixinta.'],
 ['Sideen u kafaala-qaadi karaa ilmo?','Bogga kafaala-qaadka ka eeg xulashooyinka waxbarashada iyo daryeelka guud. La xiriir SCO si aad u xaqiijiso qorshaha iyo helitaankiisa.','/kafaala-qaadka','Kafaala-qaadka agoonta'],
 ['Sideen u maamulaa iimayllada aan helo?','Haddii aad iska diiwaangeliso oo aad xaqiijiso, isticmaal xiriirka doorashada iimayllada ama ka bixista ee ku jira farriimaha SCO.'],
 ['Ma ii soo diri kartaan rasiidh?','La xiriir SCO si loo hubiyo lacagta aad dirtay. Rasiidh waa inuu ku salaysnaadaa lacag la xaqiijiyey.','/xiriir','Nala soo xiriir'],
 ['Sidee loo ilaaliyaa asturnaanta?','Ha noo soo dirin PIN, furaha sirta ah ama lambarka kaarka oo dhan. Wixii xog shakhsi ah oo la xiriirta deeqdaada, isticmaal habka rasmiga ah ee xiriirka SCO.']
];
