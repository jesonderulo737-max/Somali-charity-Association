import news from './news.json' with {type:'json'};
import {projectAreas,institutionPages,reportPages,areaPath,institutionPath,reportPath} from './ngo-content.js';
export const pageRoutes=[
 {id:'home',path:'/',label:'Bogga hore',description:"Taageer hawlaha Ururka Samafalka Soomaaliyeed."},
 {id:'giving',path:'/deeq',label:'Sadaqa iyo sakada',description:'Dooro nooca deeqda aad bixinayso.'},
 {id:'projects',path:'/mashaariicda',label:'Mashaariicda',description:'Mashaariicda biyaha, quudinta, Ciidda iyo afurka Ramadaanka.'},
 {id:'news',path:'/wararka',label:'Wararka',description:'Wararka iyo warbixinnada mashaariicda SCO.'},
 {id:'about',path:'/nagu-saabsan',label:'Nagu saabsan',description:"Himilada, aragtida iyo goobaha ay SCO ka shaqayso."},
 {id:'photos',path:'/sawirrada',label:'Sawirrada',description:'Sawirrada xafladda dugsiga iyo taageerada Ciidda.'},
 {id:'graduates',path:'/ardayda',label:'Ardayda qalinjabisay',description:"Ardaydii qalin-jabisay 2025 iyo 2026."},
 {id:'activities',path:'/hawlaha',label:'Hawlaha',description:"Hawlaha ay SCO qabatay iyo warbixinnada laga diyaariyey."},
 {id:'zakat',path:'/sakada',label:'Sakada',description:"Xisaabi sakada hantidaada adigoo gelinaya hantida, deynta iyo nisaabka."},
 {id:'sponsorship',path:'/kafaala-qaadka',label:'Kafaala-qaadka agoonta',description:"Ka qayb qaado kafaala-qaadka guud ama kan waxbarashada ee xarumaha agoonta SCO."},
 {id:'contact',path:'/xiriir',label:'Nala soo xiriir',description:"Lambarka, iimaylka iyo cinwaanka SCO."}
 ,{id:'impact',path:'/saameyn',label:'Bogga waxqabadka',description:'Xogta guud ee waxqabadka'},
 {id:'transparency',path:'/isla-xisaabtan',label:'Isla-xisaabtan',description:'Warbixinno iyo dukumenti rasmi ah'},
 ...projectAreas.map(project=>({id:'project-detail',path:areaPath(project.slug),label:project.title,description:project.description,project})),
 ...institutionPages.map(item=>({id:'institution-detail',path:institutionPath(item.slug),label:item.title,description:item.title,item})),
 ...reportPages.map(item=>({id:'report-detail',path:reportPath(item.slug),label:item.title,description:item.title,item}))
];
export const legacyPages={'#home':'/','#programs':'/mashaariicda','#news':'/wararka','#about':'/nagu-saabsan','#scholarships':'/sawirrada','#graduates':'/ardayda','#activities':'/hawlaha','#zakat':'/sakada','#contact':'/xiriir'};
export const articlePath=id=>'/wararka/'+encodeURIComponent(id);
export function resolveRoute(pathname,hash=''){
 let path=pathname.replace(/\/+$/,'')||'/';
 if(path==='/'&&legacyPages[hash])path=legacyPages[hash];
 const page=pageRoutes.find(item=>item.path===path);
 if(page)return page;
 if(path.startsWith('/wararka/')){let id;try{id=decodeURIComponent(path.slice('/wararka/'.length));}catch{return {id:'not-found',path,label:'Boggan lama helin'};}const article=news.find(item=>item.id===id);if(article)return {id:'article',path:articlePath(id),label:article.title,description:article.summary,article};if(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))return {id:'published-article',path:articlePath(id),label:'Wararka',slug:id};}
 return {id:'not-found',path,label:'Boggan lama helin',description:'Bogga aad raadineyso lama helin.'};
}
