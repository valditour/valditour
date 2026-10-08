'use client';
import {useEffect,useState} from 'react';
import PublishedSchedule from '../../components/published-schedule';
import LocationLinks from '../../components/location-links';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft,MapPin,Accessibility} from 'lucide-react';
import type {Dataset,Place} from '../../domain/types';
import {safeExternalURL,safeReturnPath} from '../../domain/storage';
import {formatDate,localNow} from '../../domain/time';
import {confirmedPartner} from '../../domain/routes';
import {ExternalLinkButton,categoryNames} from '../../components/ui';
import PlaceGallery from '../../components/place-gallery';
import {FavoriteButton} from '../../components/preferences';
import InfoCard from '../../components/info-card';

export default function PlaceDetail({place,data}:{place:Place;data:Dataset}) {
  const params=useSearchParams();
  const [mobile,setMobile]=useState(false);
  useEffect(()=>{const media=window.matchMedia('(max-width: 800px)');const update=()=>setMobile(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
  const [today,setToday]=useState<string|null>(null);
  useEffect(()=>{setToday(localNow().date);},[]);
  const lodging=place.categoria==='alojamiento';
  const savalPrices=place.id==='parque-saval'&&place.precios.length>0;
  const obrienPrices=place.id==='submarino-obrien'&&place.precios.length>0;


  const officialURL=place.contactoPublicado?.web?safeExternalURL(place.contactoPublicado.web):null;
  const zone=data.zonas.find(z=>z.id===place.zonaId);
  const partner=today?confirmedPartner(place,today):false;
  const unit:Record<string,string>={persona:'por persona',habitacion_noche:'por habitación y noche',persona_noche:'por persona y noche',consumo:'por consumo',trayecto:'por trayecto',aporte_voluntario:'aporte voluntario',otra:'consultar condiciones'};


  const image=<PlaceGallery place={place}/>;
  const description=<section className="reading-section">
          <h2>Qué encontrarás</h2><p>{place.descripcion}</p>
          {partner&&<p className="partner-tag">Afiliación vigente comprobada a la Cámara</p>}
        </section>;
  const location=<section className="reading-section">
          <div className="section-title"><h2><MapPin size={22}/>Ubicación y acceso</h2><InfoCard title="Ubicación y acceso"><p>{place.acceso.indicaciones?'Las indicaciones corresponden a la información publicada por las fuentes.':'La entrada exacta y las indicaciones de acceso están pendientes de comprobar.'}</p><p>Elige Apple Maps o Google Maps para buscar el lugar. Son servicios externos; el navegador y el dispositivo determinan si abren la web o una aplicación. Comprueba la entrada y el transporte: la búsqueda no confirma una ruta navegable.</p></InfoCard></div>
          <p>{place.ubicacion.referenciaPublicada}</p>
          {place.acceso.indicaciones&&<p>{place.acceso.indicaciones}</p>}
          <LocationLinks name={place.nombre} address={place.ubicacion.referenciaPublicada}/>
          {place.acceso.condiciones.length>0&&<ul className="condition-list">{place.acceso.condiciones.map((x,i)=><li key={i}>{x}</li>)}</ul>}
        </section>;
  const accessibility=<section className="reading-section">
          <div className="section-title"><h2><Accessibility size={22}/>Condiciones de accesibilidad</h2><InfoCard title="Condiciones de accesibilidad"><p>La accesibilidad física del lugar requiere confirmación. Una web accesible no garantiza que todos los recorridos lo sean.</p><p>«No informado» significa que no hay información comprobada para esa característica. Consulta al prestador si necesitas apoyos específicos.</p></InfoCard></div>
          <dl className="data-list">{place.accesibilidad.map(a=><div key={a.caracteristica}><dt>{({entrada_sin_escalones:'Entrada sin escalones',superficie:'Superficie del recorrido',pendiente:'Pendientes',banos_accesibles:'Baños accesibles',descanso:'Lugares de descanso'} as Record<string,string>)[a.caracteristica]||a.caracteristica}</dt><dd>{a.estado==='no_informado'?'No informado':a.estado==='si'?'Sí, según fuente':'No, según fuente'}</dd></div>)}</dl>
        </section>;
  const schedule=<PublishedSchedule schedule={place.horarios} consulted={place.editorial.consultadoEl} lodging={lodging} sources={data.fuentes}>
          {lodging&&officialURL&&<ExternalLinkButton href={officialURL} className="button">Consultar en la web oficial</ExternalLinkButton>}
        </PublishedSchedule>;
  const prices=<section className="surface">
          <div className="section-title"><h2>{lodging?'Tarifas de alojamiento':'Precios publicados'}</h2><InfoCard title={lodging?'Tarifas de alojamiento':'Precios publicados'}><p>Los precios dependen de sus condiciones, grupo y fecha de referencia. Un precio no informado no significa que sea gratuito.</p>{savalPrices&&<p><ExternalLinkButton href="https://muniparquesvaldivia.cl/parque-saval-2/">Valores publicados por Muniparques</ExternalLinkButton><br/>Referencia: {formatDate(place.precios[0].fechaReferencia)}</p>}{obrienPrices&&<><p>{place.precios[0].condiciones}</p><p><ExternalLinkButton href="https://www.registromuseoschile.cl/663/w3-article-119207.html">Registro de Museos de Chile</ExternalLinkButton><br/>Referencia: {formatDate(place.precios[0].fechaReferencia)}</p></>}{lodging&&<p>Consulta la tarifa según fechas, habitación y ocupación en la web del alojamiento.</p>}</InfoCard></div>
          {savalPrices||obrienPrices?<ul className="price-list">{place.precios.map((p,i)=><li key={i}><strong>{p.importe===null?'Precio por confirmar':p.importe===0?'Exento':new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(p.importe)}</strong><span>{p.grupo}{obrienPrices?' · por persona':''}</span></li>)}</ul>:
          place.precios.length?<ul className="price-list">{place.precios.map((p,i)=><li key={i}><strong>{p.importe===null?(lodging?'Consultar tarifa':'Consultar aporte'):p.importe===0?(lodging?'Sin cobro según fuente':'Entrada gratuita'):new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(p.importe)}</strong><span>{p.grupo} · {unit[p.unidad]||p.unidad}</span>{p.condiciones&&<small>{p.condiciones}</small>}<small>Referencia: {formatDate(p.fechaReferencia)}</small></li>)}</ul>:<p>{lodging?'Consultar tarifa':'Precio por confirmar'}</p>}
        </section>;
  const contact=place.contactoPublicado&&(place.contactoPublicado.telefono||place.contactoPublicado.email||(!lodging&&place.contactoPublicado.web))&&<section className="surface">
          <h2>{lodging?'Contacto publicado':'Consulta al prestador'}</h2>
          {place.contactoPublicado.telefono&&<p>{place.contactoPublicado.telefono}</p>}
          {place.contactoPublicado.email&&<p className="break-word">{place.contactoPublicado.email}</p>}
          {!lodging&&place.contactoPublicado.web&&<ExternalLinkButton href={place.contactoPublicado.web}>Ver sitio oficial</ExternalLinkButton>}
        </section>;

  return <>
    <div className="detail-navigation">
      <Link href={safeReturnPath(params.get('volver'))} className="back-link"><ArrowLeft size={18}/>Volver a resultados</Link>
      <Link href="/informacion/" className="sample-link">Sobre esta muestra</Link>
    </div>
    <div className="detail-heading">
      <div><p className="category">{categoryNames[place.categoria]}</p><h1>{place.nombre}</h1><p className="location"><MapPin size={18}/>{zone?.nombre} · {place.comuna}</p></div>
      <FavoriteButton id={`lugar:${place.id}`} name={place.nombre}/>
    </div>
    {mobile?<div className="place-mobile-content">
      {image}{description}{schedule}{prices}{location}{accessibility}{contact||<section className="surface"><h2>Consulta al prestador</h2><p>Contacto por confirmar. Consulta las fuentes de esta ficha.</p></section>}
    </div>:<div className="detail-grid place-detail-grid">
      <div>{image}{description}{location}{accessibility}</div>
      <aside className="detail-sidebar">{schedule}{prices}{contact}</aside>
    </div>}
  </>;
}
