import React from 'react';
import images from './project-images.json';

export function ProjectImage({src,alt,priority=false,sizes:preferredSizes}){
 const image=images[src];
 const sizes=priority?'(max-width: 760px) 100vw, 62vw':'(max-width: 580px) 100vw, (max-width: 1100px) 50vw, 25vw';
 return <picture>
  {image?.variants.length>0&&<source type="image/webp" sizes={preferredSizes??sizes} srcSet={image.variants.map(item=>item.src+' '+item.width+'w').join(', ')}/>}
  <img src={src} alt={alt} width={image?.width} height={image?.height} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} decoding="async"/>
 </picture>;
}
