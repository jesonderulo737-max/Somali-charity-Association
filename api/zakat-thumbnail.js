// Only these publisher-supplied video IDs are allowed; no user-provided URLs.
export const thumbnailSources={
 yTgWMrpxbZ0:['https://i.ytimg.com/vi/yTgWMrpxbZ0/hqdefault.jpg'],
 'dpkr--h-roE':['https://i.ytimg.com/vi/dpkr--h-roE/hqdefault.jpg','https://d1.islamhouse.com/data/so/ih_videos/pic/pic_index/898810.jpg'],
 '0OUMDdOAhyA':['https://i.ytimg.com/vi/0OUMDdOAhyA/hqdefault.jpg','https://d1.islamhouse.com/data/so/ih_videos/pic/pic_index/898816.jpg']
};
export default async function handler(req,res){
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).end();}
 const id=req.query?.id;
 if(typeof id!=='string'||!Object.hasOwn(thumbnailSources,id))return res.status(404).end();
 for(const url of thumbnailSources[id]){
  try{
   const image=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(4500)});
   if(!image.ok||!['image/jpeg','image/png','image/webp'].includes(image.headers.get('content-type')?.split(';')[0]))continue;
   const length=Number(image.headers.get('content-length')||0);if(length>2000000)continue;
   const reader=image.body.getReader();let size=0;const chunks=[];
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2000000){await reader.cancel();break;}chunks.push(value);}
   if(!size||size>2000000)continue;
   res.setHeader('Content-Type',image.headers.get('content-type').split(';')[0]);
   res.setHeader('Cache-Control','public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
   return res.status(200).send(Buffer.concat(chunks.map(chunk=>Buffer.from(chunk))));
  }catch{}
 }
 res.setHeader('Cache-Control','no-store');return res.status(502).end();
}
