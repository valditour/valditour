import type {Dataset,TourRoute} from '../domain/types';
import {durationText} from '../domain/route-estimate';
import {formatDate} from '../domain/time';
import {ExternalLinkButton} from './ui';
import InfoCard from './info-card';

export default function RouteEstimate({route,data}:{route:TourRoute;data:Dataset}) {
  const e=route.estimacionEditorial;
  if(!e)return null;
  const name=(id:string)=>data.lugares.find(p=>p.id===id)?.nombre||id;
  const sourceURL=(ids:string[])=>data.fuentes.find(s=>ids.includes(s.id))?.url;
  return <section className="surface route-estimate">
    <div className="section-title"><h2>Tiempo total aproximado</h2><InfoCard title="Tiempo total aproximado"><p>Presupuesto editorial para organizarte. Las conexiones son estimaciones de Google Maps consultadas el {formatDate(e.consultadoEl)}; pueden variar. Falta confirmar accesos y apertura para el día de tu visita.</p><ul>{e.limitaciones.map((text,i)=><li key={i}>{text}</li>)}</ul></InfoCard></div>
    <p><strong>{durationText(e.totalMin)} · {route.modoPrincipal==='a_pie'?'A pie':'En vehículo'}</strong></p>
    <p>Desde {name(route.origenLugarId)} hasta {name(route.paradas.at(-1)!.lugarId)}. Sin regreso ni viaje desde tu alojamiento.</p>
    <dl className="data-list">{[['Visitas',e.visitasMin],['Conexiones',e.trasladosMin],['Pausas',e.pausasMin],['Margen de acceso y espera',e.margenMin]].map(([label,n])=><div key={String(label)}><dt>{label}</dt><dd>{durationText(Number(n))}</dd></div>)}</dl>
    <h3>Conexiones entre paradas</h3>
    <ul className="condition-list">{e.conexiones.map(c=>{const url=sourceURL(c.fuenteIds);return <li key={`${c.origenLugarId}-${c.destinoLugarId}`}><strong>{name(c.origenLugarId)} → {name(c.destinoLugarId)}</strong><p>{c.minutos} min · {new Intl.NumberFormat('es-CL').format(c.distanciaKm)} km · {c.modo==='a_pie'?'A pie':'En vehículo'}.</p>{c.advertencia&&<p>{c.advertencia}</p>}{url&&<ExternalLinkButton href={url}>Actualizar en Google Maps</ExternalLinkButton>}</li>;})}</ul>
    <h3>Regreso opcional al origen</h3>
    <p>{name(e.regreso.origenLugarId)} → {name(e.regreso.destinoLugarId)}: {e.regreso.minutos} min aproximadamente. No incluido en el total. Si lo añades, reserva {durationText(e.totalMin+e.regreso.minutos)}, más cualquier demora adicional.</p>
    {e.regreso.advertencia&&<p>{e.regreso.advertencia}</p>}
    {sourceURL(e.regreso.fuenteIds)&&<ExternalLinkButton href={sourceURL(e.regreso.fuenteIds)!}>Actualizar el regreso en Google Maps</ExternalLinkButton>}
  </section>;
}
