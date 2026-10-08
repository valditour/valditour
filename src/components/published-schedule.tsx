import type {ReactNode} from 'react';
import {Clock,BedDouble} from 'lucide-react';
import type {Schedule,Source} from '../domain/types';
import {formatDate} from '../domain/time';
import {safeExternalURL} from '../domain/storage';
import {exceptionDate,scheduleDays,scheduleHours,scheduleRows,seasonDate} from '../domain/schedule-presentation';
import InfoCard from './info-card';

export default function PublishedSchedule({schedule,consulted,sources=[],lodging=false,children,compact=false}:{schedule:Schedule;consulted:string;sources?:Source[];lodging?:boolean;children?:ReactNode;compact?:boolean}){
  const title=lodging?'Disponibilidad y reservas':'Horarios y cierres';
  const google=schedule.referenciaGoogle;
  const rows=scheduleRows(schedule,consulted);
  const seasons=schedule.temporadas.filter(s=>s.desdeMesDia!=='01-01'||s.hastaMesDia!=='12-31').sort((a,b)=>a.desdeMesDia.localeCompare(b.desdeMesDia));
  const exceptions=[...schedule.excepciones].sort((a,b)=>(a.fechaDesde||a.mesDiaAnual||'').localeCompare(b.fechaDesde||b.mesDiaAnual||''));
  const policy=({cierra:'Cerrado',mantiene_horario:'Horario habitual',cierra_irrenunciables:'Cerrado en irrenunciables'} as Record<string,string>)[schedule.politicaFeriados.estado];
  const sourceLinks=(ids:string[])=>sources.filter(s=>ids.includes(s.id)).map(s=>{const url=safeExternalURL(s.url);return url?<p key={s.id}><a href={url} target="_blank" rel="noopener noreferrer">{s.origen}<span className="sr-only"> (abre en otra pestaña)</span></a></p>:null;});
  return <section className={`surface published-schedule${compact?' schedule-compact':''}`}>
    <div className="section-title">
      {compact?<h3>{title}</h3>:<h2>{lodging?<BedDouble size={22}/>:<Clock size={22}/>}<span>{title}</span></h2>}
      <InfoCard title={title}>
        {lodging?<><p>La consulta y la reserva se realizan fuera de Valditour.</p><p>Confirma habitaciones y condiciones directamente con el alojamiento.</p></>:<p>Horarios publicados como referencia para la visita.</p>}
        {schedule.textoPublicado&&<p>{schedule.textoPublicado}</p>}
        {schedule.observaciones?.map((text,i)=><p key={i}>{text}</p>)}
        {google&&<>
          <p><em><u>{google.uso==='sin_horario'?'Google Maps consultado: sin horario publicado.':google.uso==='contraste'?'Horario obtenido de Google Maps para contrastar.':'Horario obtenido de Google Maps.'}</u></em></p>
          <p>{google.texto}</p><p>Consulta de Google Maps: {formatDate(google.consultadoEl)}.</p>
          {sources.filter(s=>google.fuenteIds.includes(s.id)).map(s=>{const url=safeExternalURL(s.url);return url?<p key={s.id}><a href={url} target="_blank" rel="noopener noreferrer">Ver ficha en Google Maps<span className="sr-only"> (abre en otra pestaña)</span></a></p>:null;})}
        </>}
        <p>Consulta de fuente: {formatDate(consulted)}.</p>
        {seasons.length>0&&<p>El horario principal corresponde al período de la fecha de consulta. Las demás temporadas figuran en Fechas especiales y cierres.</p>}
        {!lodging&&<p>La ficha no calcula si el recinto está abierto en un momento determinado. Confirma cambios antes de visitar.</p>}
        {sourceLinks(schedule.fuenteIds.filter(id=>!google?.fuenteIds.includes(id)))}
      </InfoCard>
    </div>
    <dl className="schedule-rows">{rows.map((r,i)=><div key={i}><dt>{r.etiqueta}:</dt><dd>{r.texto}</dd></div>)}
      {schedule.ultimoIngreso&&<div><dt>Último ingreso:</dt><dd>{schedule.ultimoIngreso.replace(/^0/,'')} hrs.</dd></div>}
      {!lodging&&policy&&<div><dt>Feriados:</dt><dd>{policy}</dd></div>}
    </dl>
    {schedule.requiereConfirmacion&&!rows.every(r=>r.texto==='Por confirmar')&&<p className="schedule-status">Horario por confirmar</p>}
    {!lodging&&<details className="schedule-dates"><summary>Fechas especiales y cierres</summary>
      {seasons.length>0&&<div className="schedule-seasons"><h3>Temporadas</h3>{seasons.map(s=><div className="schedule-season" key={s.id}><strong>{seasonDate(s)}</strong><p><strong>{scheduleDays(s.diasISO)}:</strong> {scheduleHours(s.tramos)}</p></div>)}</div>}
      {exceptions.length>0&&<div className="schedule-exceptions">{exceptions.map(e=><div className="schedule-date-row" key={e.id}>
        <div><strong>{exceptionDate(e)}</strong><p>{e.accion==='cerrado'?'Cerrado':`${e.accion==='apertura_excepcional'?'Apertura excepcional':'Horario especial'}: ${e.tramos.length?scheduleHours(e.tramos):'por confirmar'}`}{e.alcance!=='recinto'&&` · ${e.alcance}`}</p></div>
        <InfoCard title={`${e.accion==='cerrado'?'Cierre':'Horario especial'} · ${exceptionDate(e)}`}><p>{e.motivo}</p><p>Alcance: {e.alcance}.</p>{e.consultadoEl&&<p>Consulta: {formatDate(e.consultadoEl)}.</p>}{sourceLinks(e.fuenteIds)}</InfoCard>
      </div>)}</div>}
      {!seasons.length&&!exceptions.length&&<p>Por confirmar.</p>}
    </details>}
    {children}
  </section>;
}
