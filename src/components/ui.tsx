import {durationText} from '../domain/route-estimate';
import Link from 'next/link';import {ExternalLink,MapPin,ArrowRight,BookOpen,ChevronDown} from 'lucide-react';
import type {Category,Place,Source,TourEvent,TourRoute,Zone} from '../domain/types';
import {safeExternalURL} from '../domain/storage';import {eventWhen} from '../domain/events';
import {FavoriteButton} from './preferences';
import InfoCard from './info-card';
import PlaceCover from './place-cover';
import SourceDisclosure from './source-disclosure';
import {usableImage} from '../domain/images';
export const categoryNames:Record<Category,string>={naturaleza:'Naturaleza',patrimonio:'Patrimonio y cultura',gastronomia:'Comer y beber',alojamiento:'Dónde dormir'};
const art:Record<Category,string>={naturaleza:'bosque',patrimonio:'patrimonio',gastronomia:'sabores',alojamiento:'alojamiento'};
export function Illustration({category='patrimonio',hero=false}:{category?:Category;hero?:boolean}){return <div className={`illustration ${hero?'hero-art':''}`}><img src={`/illustrations/${hero?'ribera':art[category]}.svg`} alt="" width="800" height="540" loading={hero?'eager':'lazy'}/>{!hero&&<span className="art-label">Ilustración</span>}</div>;}
export function ExternalLinkButton({href,children,className='text-link'}:{href:string;children:React.ReactNode;className?:string}){const safe=safeExternalURL(href);return safe?<a href={safe} className={className} target="_blank" rel="noopener noreferrer">{children}<ExternalLink size={16} aria-hidden="true"/><span className="sr-only"> (abre otra pestaña)</span></a>:<span>Enlace no disponible</span>;}
export function Notice({children,title='Información por confirmar'}:{children:React.ReactNode;title?:string}){return <aside className="notice"><strong>{title}</strong><div>{children}</div></aside>;}
export function Sources({ids,sources,date,compact=false}:{ids:string[];sources:Source[];date:string;compact?:boolean}){
  const listed=ids.map(id=>sources.find(s=>s.id===id)).filter((s):s is Source=>Boolean(s&&safeExternalURL(s.url)));
  return <section className={`source-list${compact?' source-list-compact':''}`} aria-label="Fuentes de esta ficha">
    <SourceDisclosure>
      <summary><BookOpen size={20} aria-hidden="true"/><span>Ver Fuentes</span><ChevronDown className="source-chevron" size={20} aria-hidden="true"/></summary>
      <div className="source-content">
        <div className="section-title"><h2>Fuentes de esta ficha</h2><InfoCard title="Fuentes de esta ficha"><p>La consulta de una fuente no confirma disponibilidad actual. Comprueba los datos que necesites antes de visitar el lugar o asistir a la actividad.</p></InfoCard></div>
        <p>Consultadas el {date}.</p>
        {listed.length?<ul>{listed.map(s=><li key={s.id}><ExternalLinkButton href={s.url}>{s.origen}</ExternalLinkButton></li>)}</ul>:<p>Fuente pendiente de publicar.</p>}
      </div>
    </SourceDisclosure>
  </section>;
}
export function PlaceCard({place,zone,returnPath,label}:{place:Place;zone?:Zone;returnPath?:string;label?:string}){const image=place.imagenes.find(usableImage);return <article className="place-card"><div className="card-art"><PlaceCover key={image?.ruta||place.categoria} image={image} fallback={<Illustration category={place.categoria}/>}/><FavoriteButton id={`lugar:${place.id}`} name={place.nombre}/></div><div className="card-content"><span className="category">{categoryNames[place.categoria]}</span><h3><Link href={`/lugares/${place.slug}/${returnPath?`?volver=${encodeURIComponent(returnPath)}`:''}`}>{place.nombre}</Link></h3><p className="location"><MapPin size={15}/>{zone?.nombre||place.comuna}</p><p className="card-description">{place.descripcion}</p>{label&&<p className="availability-pill">{label}</p>}<Link className="card-action" href={`/lugares/${place.slug}/${returnPath?`?volver=${encodeURIComponent(returnPath)}`:''}`}>Ver información<ArrowRight size={17}/></Link></div></article>;}
export function EventCard({event,returnPath}:{event:TourEvent;returnPath?:string}){return <article className="event-card"><div className="event-date"><strong>{event.fecha.inicioFecha.slice(8)}</strong><span>{new Intl.DateTimeFormat('es',{month:'short',timeZone:'UTC'}).format(new Date(`${event.fecha.inicioFecha}T12:00:00Z`))}</span></div><div className="event-body"><span className="category">{event.tipo==='musica'?'Música':event.tipo==='cine'?'Cine':event.tipo==='deporte'?'Deporte':event.tipo==='danza'?'Danza':'Cultura'}</span><h3><Link href={`/eventos/${event.slug}/${returnPath?`?volver=${encodeURIComponent(returnPath)}`:''}`}>{event.titulo}</Link></h3><p>{eventWhen(event)}</p><p className="muted">{event.recintoPublicado}</p><span className="small-tag">{event.estadoEvento==='cancelado'?'Cancelado':event.programacion==='preliminar'?'Programa preliminar':'Anunciado en fuente'}</span></div><FavoriteButton id={`evento:${event.id}`} name={event.titulo}/></article>;}
export function RouteCard({route}:{route:TourRoute}){return <article className="route-card"><div><span className="small-tag">{route.editorial.estadoPublicacion==='publicado'?'Ruta curada':'Propuesta en revisión'}</span><h3><Link href={`/rutas/${route.slug}/`}>{route.nombre}</Link></h3><p>{route.paradas.length} paradas · {route.modoPrincipal==='a_pie'?'A pie':'En vehículo'}</p><p className="muted">{route.estimacionEditorial?`${durationText(route.estimacionEditorial.totalMin)} aproximadamente · sin regreso`:route.tiempo.totalMin===null?'Duración pendiente de comprobar':`${route.tiempo.totalMin} minutos estimados`}</p></div><Link className="button secondary" href={`/rutas/${route.slug}/`}>Ver propuesta<ArrowRight size={17}/></Link></article>;}

