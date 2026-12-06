import React, {useRef, useState} from 'react';
import {useLanguage} from './Language.jsx';
import {mapOutlines} from './service-area-outlines.js';
import {gedo, mapPoint, serviceTowns} from './service-areas.js';

const mainTowns = serviceTowns.filter(place => place.group !== 'gedo');
const gedoTowns = serviceTowns.filter(place => place.group === 'gedo');
const mapLabels = [
  {name: 'Soomaaliya', latitude: 8.1, longitude: 49.1, style: 'somalia'},
  {name: 'Itoobiya', latitude: 7.2, longitude: 41.8, style: 'neighbour'},
  {name: 'Kenya', latitude: 1.1, longitude: 39.5, style: 'neighbour'},
  {name: 'Badweynta Hindiya', latitude: 3.7, longitude: 49.2, style: 'sea'},
];

export function ServiceAreas() {
  const {language, t} = useLanguage();
  const [selected, setSelected] = useState(null);
  const map = useRef(null);
  const zoom = selected?.group === 'gedo';
  const selectionLabel = selected
    ? selected[language] + (selected.group === 'ethiopia' ? ', ' + t('Itoobiya') : '')
    : t('Khariidadda goobaha SCO');

  function choosePlace(place, event) {
    setSelected(place);
    if (event.detail > 0 && map.current?.getBoundingClientRect().bottom < 100) {
      map.current.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  }

  function placeButton(place) {
    return (
      <button
        key={place.id}
        type="button"
        aria-pressed={selected?.id === place.id}
        onClick={event => choosePlace(place, event)}
      >
        {place[language]}{place.group === 'ethiopia' ? ', ' + t('Itoobiya') : ''}
      </button>
    );
  }

  return (
    <section className="section service-areas" id="goobaha" aria-labelledby="service-areas-title">
      <div className="service-heading">
        <h2 id="service-areas-title">{t('Goobaha aan ka shaqayno')}</h2>
        <p>{t('Waxaan ka shaqaynaa magaalooyin iyo deegaanno ku yaal Soomaaliya iyo Jigjiga, Itoobiya.')}</p>
      </div>
      <div className="service-layout">
        <figure className="service-map" ref={map}>
          <div className="service-map-top">
            <span aria-live="polite">{selectionLabel}</span>
            <button type="button" onClick={() => setSelected(null)} hidden={!selected}>
              {t('Dhammaan goobaha')}
            </button>
          </div>
          <svg
            viewBox={zoom ? '79 323 152 155' : '0 0 565 600'}
            role="img"
            aria-label={t(zoom ? 'Khariidadda gobolka Gedo' : 'Khariidadda goobaha SCO')}
          >
            {['kenya', 'ethiopia', 'djibouti'].map(country => (
              <path key={country} d={mapOutlines[country]} className="map-neighbour" fillRule="evenodd"/>
            ))}
            <path d={mapOutlines.somalia} className="map-country" fillRule="evenodd"/>
            <path
              d={mapOutlines.gedo}
              className={zoom ? 'map-region map-region-active' : 'map-region'}
              onClick={() => setSelected(gedo)}
            />
            {!zoom && mapLabels.map(({name, latitude, longitude, style}) => {
              const [x, y] = mapPoint(latitude, longitude);
              return <text key={name} x={x} y={y} className={'map-text map-text-'+style}>{t(name)}</text>;
            })}
            {(zoom ? gedoTowns : serviceTowns).map(place => {
              const [x, y] = mapPoint(place.latitude, place.longitude);
              const active = selected?.id === place.id;
              return (
                <g key={place.id} transform={'translate('+x+' '+y+')'} className="map-pin" onClick={() => setSelected(place)}>
                  <title>{place[language]}</title>
                  <circle r={zoom ? 5 : 11} fill="transparent"/>
                  <circle r={zoom ? 2 : 5} className={active ? 'map-dot map-dot-active' : 'map-dot'}/>
                </g>
              );
            })}
            {selected?.latitude !== undefined && (() => {
              const [x,y] = mapPoint(selected.latitude, selected.longitude);
              const left = !zoom && x > 410 || zoom && x > 190;
              return (
                <text
                  className={zoom ? 'map-selection map-selection-close' : 'map-selection'}
                  pointerEvents="none"
                  x={x + (left ? -1 : 1) * (zoom ? 4 : 11)}
                  y={y - (zoom ? 3 : 8)}
                  textAnchor={left ? 'end' : 'start'}
                >
                  {selected[language]}
                </text>
              );
            })()}
          </svg>
          <figcaption>
            <span><i className="service-legend-dot" aria-hidden="true"/>{t('Magaalo ama deegaan')}</span>
            <span><i className="service-legend-region" aria-hidden="true"/>{gedo[language]}</span>
          </figcaption>
        </figure>
        <div className="service-directory">
          <p>{t('Dooro goob si aad khariidadda uga aragto.')}</p>
          <div className="service-place-group" role="group" aria-label={t('Goobaha SCO')}>
            {mainTowns.map(placeButton)}
          </div>
          <h3>{gedo[language]}</h3>
          <div className="service-place-group" role="group" aria-label={gedo[language]}>
            {placeButton(gedo)}
            {gedoTowns.map(placeButton)}
          </div>
          <div className="service-credits">
            {t('Xogta khariidadda')}{' · '}
            <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener noreferrer">geoBoundaries</a>{' · '}
            <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a>{' · '}
            <a href="https://faoswalim.org/resources/water/Water_Resources_Assessment%20_Water_supply_Planning_Rehabilitation_Survey.pdf#page=124" target="_blank" rel="noopener noreferrer">FAO SWALIM</a>
          </div>
        </div>
      </div>
    </section>
  );
}
