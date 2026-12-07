import React,{useState} from 'react';
import {useLanguage} from './Language.jsx';
import {mapOutlines} from './service-area-outlines.js';
import {gedo, mapPoint, serviceTowns} from './service-areas.js';
import campaigns from './campaigns.json';

const overviewProjection = [.76, .028, -.14, .704, 72, 18];
const detailProjection = [1.85, .14, -.21, 1.89, 0, -616];
const neighbours = ['kenya', 'ethiopia', 'djibouti'];

// Label positions are offset intentionally, especially where towns are close to
// each other. Leader lines connect the text back to the projected coordinates.
const overviewLabels = {
  mogadishu: [251, 328],
  baidoa: [163, 294, 'end'],
  bosaso: [397, 42, 'middle'],
  marko: [231, 356],
  barawe: [166, 371, 'end'],
  hargeisa: [219, 148, 'middle'],
  berbera: [267, 61, 'middle'],
  burco: [300, 113],
  borama: [188, 76, 'end'],
  jigjiga: [171, 123, 'end'],
  cabudwaaq: [306, 200],
  'dhuuso-mareeb': [306, 249],
  balanbale: [243, 217, 'end'],
  lascanod: [352, 149],
};
const detailLabels = {
  bardhere: [235, 219],
  garbaharey: [193, 118, 'end'],
  ceelwaaq: [144, 172],
  luuq: [265, 91],
  doolow: [225, 42],
  'beled-xaawo': [178, 65, 'end'],
  buurdhuubo: [257, 143],
};

const nightStars = [
  [25, 25, 1.1], [103, 37, .7], [66, 129, 1.1], [20, 197, .8],
  [115, 203, .65], [33, 277, .9], [65, 351, 1.15], [46, 427, .65],
  [115, 442, .9], [169, 28, .75], [347, 29, .8], [444, 33, 1.2],
  [450, 102, .7], [420, 177, 1.1], [461, 246, .85], [432, 301, .9],
  [337, 340, .85], [393, 383, 1.1], [453, 403, .85], [265, 442, .8],
  [323, 455, 1.05], [433, 449, .6],
];

function project([x, y], [a, b, c, d, e, f]) {
  return [a * x + c * y + e, b * x + d * y + f];
}

function MapLabel({point, label, position, region = false, selected, onSelect}) {
  const [x, y] = point;
  const [labelX, labelY, anchor = 'start'] = position;
  return (
    <g className={region ? 'atlas-marker atlas-region-marker' : 'atlas-marker'}
      role="button" tabIndex={0} aria-label={label} aria-pressed={selected}
      onClick={onSelect} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onSelect();}}}>
      <circle cx={x} cy={y} r="11" fill="transparent"/>
      <path className="atlas-leader" d={'M'+x+','+y+' L'+labelX+','+(labelY-4)}/>
      <circle className="atlas-pin-glow" cx={x} cy={y} r="7"/>
      <circle className="atlas-pin" cx={x} cy={y} r="3.2"/>
      <text className="atlas-name" x={labelX} y={labelY} textAnchor={anchor}>{label}</text>
    </g>
  );
}

function ServiceMap({detail = false, zoom = 1, selected, onSelect}) {
  const {language, t} = useLanguage();
  const id = detail ? 'service-detail' : 'service-overview';
  const projection = detail ? detailProjection : overviewProjection;
  const positions = detail ? detailLabels : overviewLabels;
  const towns = serviceTowns.filter(place => place.id in positions);
  const title = t(detail ? 'Khariidadda gobolka Gedo' : 'Khariidadda goobaha SCO');
  const transform = 'matrix('+projection.join(' ')+')';
  const width=475/zoom;
  const height=466/zoom;
  const overviewBox=[(475-width)/2,(466-height)/2,width,height].join(' ');
  return (
    <svg
      className={detail ? 'atlas-svg atlas-svg-detail' : 'atlas-svg atlas-svg-overview'}
      id={id}
      viewBox={detail ? '60 12 303 274' : overviewBox}
      role="group"
      aria-labelledby={id+'-title '+id+'-places'}
    >
      <title id={id+'-title'}>{title}</title>
      <desc id={id+'-places'}>{[...towns.map(town => town[language]), ...(detail ? [] : [gedo[language]])].join(', ')}</desc>
      <defs>
        <linearGradient id={id+'-land'} x1="0%" x2="90%" y1="0%" y2="100%">
          <stop offset="0%" stopColor="#367ea3"/>
          <stop offset="57%" stopColor="#17466b"/>
          <stop offset="100%" stopColor="#10324f"/>
        </linearGradient>
        <linearGradient id={id+'-region'} x1="0%" x2="95%" y1="0%" y2="100%">
          <stop offset="0%" stopColor="#80592f"/>
          <stop offset="100%" stopColor="#4d3c37"/>
        </linearGradient>
        <pattern id={id+'-lines'} width="32" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
          <path d="M0 9c8-5 24-5 32 0M0 14c8-5 24-5 32 0" className="atlas-contour"/>
        </pattern>
      </defs>
      {!detail && <g className="atlas-stars" aria-hidden="true">
        {nightStars.map(([x,y,r]) => <circle key={x+','+y} cx={x} cy={y} r={r}/>)}
        <path d="M56 67v8m-4-4h8m362 253v10m-5-5h10M321 63v7m-3.5-3.5h7"/>
      </g>}
      <g aria-hidden="true">
        <g transform={transform} className="atlas-surroundings">
          {neighbours.map(country => <path key={country} d={mapOutlines[country]} fillRule="evenodd"/>)}
        </g>
        {!detail && <g transform={'translate(1 9) '+transform}>
          <path className="atlas-shelf" d={mapOutlines.somalia} fillRule="evenodd"/>
        </g>}
        <g transform={transform}>
          <path className="atlas-coast" d={mapOutlines.somalia} fill={'url(#'+id+'-land)'} fillRule="evenodd"/>
          <path d={mapOutlines.somalia} fill={'url(#'+id+'-lines)'} fillRule="evenodd"/>
        </g>
        {detail && <g transform={'translate(1 5) '+transform}>
          <path className="atlas-shelf" d={mapOutlines.gedo}/>
        </g>}
        <g transform={transform}>
          <path className="atlas-gedo" d={mapOutlines.gedo} fill={'url(#'+id+'-region)'}/>
          <path d={mapOutlines.gedo} fill={'url(#'+id+'-lines)'}/>
        </g>
      </g>
      {towns.map(place => (
        <MapLabel
          key={place.id}
          point={project(mapPoint(place.latitude, place.longitude), projection)}
          label={place[language]}
          position={positions[place.id]}
          selected={selected===place.id}
          onSelect={()=>onSelect(place)}
        />
      ))}
      {!detail && <MapLabel
        point={project(mapPoint(2.8, 41.95), projection)}
        label={gedo[language]}
        position={[115, 337, 'end']}
        selected={selected===gedo.id}
        onSelect={()=>onSelect(gedo)}
        region
      />}
    </svg>
  );
}

export function ServiceAreas({note}) {
  const {language, t} = useLanguage();
  const [zoom,setZoom]=useState(1);
  const [place,setPlace]=useState(null);
  const projects=place?campaigns.filter(item=>item.location.split(' · ')[0]===place.so):[];
  return (
    <section className="section service-areas" id="goobaha" aria-labelledby="service-areas-title">
      <h2 id="service-areas-title">{t('Goobaha aan ka shaqayno')}</h2>
      {note && <p className="published-body">{note}</p>}
      <div className="project-filter" role="group" aria-label={t('Xakamaynta khariidadda')}>
        <button type="button" aria-controls="service-overview" aria-label={t('Yaree khariidadda')} disabled={zoom===1} onClick={()=>setZoom(zoom-.25)}>−</button>
        <button type="button" aria-controls="service-overview" aria-label={t('Weynee khariidadda')} disabled={zoom===2} onClick={()=>setZoom(zoom+.25)}>+</button>
        <button type="button" aria-controls="service-overview" disabled={zoom===1} onClick={()=>setZoom(1)}>{t('Ku celi cabbirka')}</button>
        <p role="status">{Math.round(zoom*100)}%</p>
      </div>
      <figure className="service-atlas">
        <div className="atlas-layout">
          <ServiceMap zoom={zoom} selected={place?.id} onSelect={setPlace}/>
          <div className="atlas-detail">
            <h3>{gedo[language]}</h3>
            <ServiceMap detail selected={place?.id} onSelect={setPlace}/>
          </div>
        </div>
        <figcaption className="service-credits">
          <div className="atlas-place-summary" aria-live="polite">
            {place&&<><h3>{place[language]}</h3>{projects.length
              ? <ul>{projects.map(item=><li key={item.id}><a href={item.url} target="_blank" rel="noopener noreferrer">{t(item.title)}</a></li>)}</ul>
              : <p>{t('Goobtan weli mashruuc gaar ah laguma daabicin.')}</p>}</>}
          </div>
          <details>
            <summary>{t('Liiska goobaha')}</summary>
            <ul className="service-place-list">{[gedo,...serviceTowns].map(area=><li key={area.id}><button type="button" aria-pressed={place?.id===area.id} onClick={()=>setPlace(area)}>{area[language]}</button></li>)}</ul>
          </details>
          <details>
            <summary>{t('Khariidadda iyo ilaha')}</summary>
            <div className="service-credit-sources">
              <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener noreferrer">geoBoundaries</a>{' · '}
              <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a>{' · '}
              <a href="https://faoswalim.org/resources/water/Water_Resources_Assessment%20_Water_supply_Planning_Rehabilitation_Survey.pdf#page=124" target="_blank" rel="noopener noreferrer">FAO SWALIM</a>
            </div>
          </details>
        </figcaption>
      </figure>
    </section>
  );
}
