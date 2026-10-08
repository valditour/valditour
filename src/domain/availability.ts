import type { Holidays, Place, Segment, Season } from './types.ts';
import { addDays, dayISO, isCivilDate, isTime, minutes } from './time.ts';
export interface Availability {state:'open'|'closed'|'unknown';label:string;detail:string;holiday:string|null;lastEntry:string|null}
function inSeason(s:Season,date:string):boolean {const d=date.slice(5);return s.desdeMesDia<=s.hastaMesDia ? d>=s.desdeMesDia&&d<=s.hastaMesDia : d>=s.desdeMesDia||d<=s.hastaMesDia;}
function activeSegments(p:Place,date:string,scope:string): {segments:Segment[];closed:string|null;special:boolean;conflict:boolean;known:boolean} {
  const ex=p.horarios.excepciones.filter(x=>(x.alcance==='recinto'||x.alcance===scope)&&(x.mesDiaAnual===date.slice(5)||(x.fechaDesde&&date>=x.fechaDesde&&(!x.fechaHasta||date<=x.fechaHasta))));
  if(ex.length>1 && new Set(ex.map(x=>JSON.stringify([x.accion,x.tramos]))).size>1) return {segments:[],closed:null,special:false,conflict:true,known:false};
  if(ex.length){const x=ex[0];return {segments:x.tramos,closed:x.accion==='cerrado'?x.motivo:null,special:true,conflict:false,known:true};}
  const seasons=p.horarios.temporadas.filter(s=>inSeason(s,date));
  const applicable=seasons.filter(s=>s.diasISO.includes(dayISO(date)));
  if(applicable.length>1)return {segments:[],closed:null,special:false,conflict:true,known:false};
  return {segments:applicable[0]?.tramos||[],closed:null,special:false,conflict:false,known:seasons.length>0};
}
export function availabilityOnDate(p:Place,date:string,h:Holidays,scope='recinto'):{state:'scheduled'|'closed'|'unknown';detail:string} {
  const unknown=(detail:string)=>({state:'unknown' as const,detail});
  const closed=(detail:string)=>({state:'closed' as const,detail});
  if(!isCivilDate(date))return unknown('Fecha inválida.');
  if(date<p.editorial.consultadoEl||date>p.horarios.revisarAntesDe)return unknown('El horario necesita revisión para esa fecha.');
  const current=activeSegments(p,date,scope),previous=activeSegments(p,addDays(date,-1),scope);
  if(current.conflict)return unknown('Hay horarios contradictorios.');
  if(current.closed)return closed(current.closed);
  if(p.horarios.requiereConfirmacion&&!current.special)return unknown('Confirma las diferencias de horario con el recinto.');
  const carry=!previous.conflict&&!previous.closed&&previous.segments.some(s=>s.finDiaSiguiente);
  if(current.known&&!current.segments.length&&!carry)return closed('Sin atención en el horario semanal publicado.');
  if(!current.known&&!carry)return unknown('Días de apertura por confirmar.');
  if(!current.special){
    if(date<h.coberturaDesde||date>h.coberturaHasta)return unknown('Calendario de feriados pendiente para esa fecha.');
    const holiday=h.fechas.find(x=>x.fecha===date),policy=p.horarios.politicaFeriados.estado;
    if(holiday&&(policy==='cierra'||policy==='cierra_irrenunciables'&&holiday.irrenunciable))return closed(`Cierra por ${holiday.nombre}.`);
    if(holiday&&policy!=='mantiene_horario'&&!(policy==='cierra_irrenunciables'&&!holiday.irrenunciable))return unknown('Horario de feriado por confirmar.');
  }
  return {state:'scheduled',detail:'Hay atención publicada para esa fecha; consulta las franjas en la ficha.'};
}
export function availability(p:Place,date:string,time:string,h:Holidays,scope='recinto',insideVisit=false):Availability {
  const holiday=h.fechas.find(x=>x.fecha===date);
  const base={holiday:holiday?.nombre||null,lastEntry:p.horarios.ultimoIngreso};
  const unknown=(detail:string):Availability=>({state:'unknown',label:'Horario por confirmar',detail,...base});
  const closed=(label:string,detail:string):Availability=>({state:'closed',label,detail,...base});
  if(!isCivilDate(date)||!isTime(time))return unknown('Selecciona una fecha y hora válidas.');
  if(date>p.horarios.revisarAntesDe)return unknown('La fecha elegida requiere una nueva revisión del horario. Consulta al recinto.');
  const current=activeSegments(p,date,scope), previous=activeSegments(p,addDays(date,-1),scope);
  if(current.conflict)return unknown('Hay avisos de horario contradictorios. Consulta la fuente.');
  if(current.closed)return closed('Cierre programado',current.closed);
  if(p.horarios.requiereConfirmacion&&!current.special)return unknown('Las fuentes publican horarios diferentes. Confirma el horario con el recinto antes de organizar la visita.');
  const t=minutes(time);
  const carry=previous.segments.find(s=>s.finDiaSiguiente&&t<minutes(s.fin));
  // Un día sin atención conocido conserva su motivo aunque coincida con feriado.
  if(current.known&&!current.segments.length&&!carry)return closed('Cerrado según horario','Este día no tiene atención en el horario publicado.');
  if(!current.known&&!carry)return unknown(p.horarios.textoPublicado||'No hay horario estructurado comprobado para esta fecha.');
  if(!current.special){
    if(date<h.coberturaDesde||date>h.coberturaHasta)return unknown('La fecha está fuera del calendario de feriados revisado.');
    const policy=p.horarios.politicaFeriados.estado;
    if(holiday&&(policy==='cierra'||(policy==='cierra_irrenunciables'&&holiday.irrenunciable)))return closed('Cerrado por feriado',holiday.nombre);
    if(holiday&&policy!=='mantiene_horario'&&!(policy==='cierra_irrenunciables'&&!holiday.irrenunciable))return unknown('Horario de feriado por confirmar con el recinto.');
  }
  const seg=carry||current.segments.find(s=>t>=minutes(s.inicio)&&(s.finDiaSiguiente||t<minutes(s.fin)));
  if(!seg){const next=current.segments.find(s=>minutes(s.inicio)>t);return closed('Cerrado según horario',next?`Atención prevista desde las ${next.inicio}, según horario publicado.`:'Fuera de los tramos de atención publicados.');}
  if(!insideVisit&&!carry&&!seg.finDiaSiguiente&&p.horarios.ultimoIngreso&&t>minutes(p.horarios.ultimoIngreso))return closed('Último ingreso finalizado',`El último ingreso publicado es a las ${p.horarios.ultimoIngreso}. El recinto sigue en su tramo de atención hasta las ${seg.fin}, pero no se prevé admitir nuevas visitas.`);
  return {state:'open',label:current.special?'Horario especial':'En horario de atención',detail:`Programación publicada; ${seg.finDiaSiguiente&&!carry?'cierre al día siguiente':'cierre'} a las ${seg.fin}. Confirma posibles contingencias.`,...base};
}
export function visitFits(p:Place,date:string,time:string,duration:number,h:Holidays,scope='recinto'):{ok:boolean;reason:string} {
  if(!isCivilDate(date)||!isTime(time))return {ok:false,reason:'Selecciona una fecha y hora válidas.'};
  if(!Number.isFinite(duration)||duration<=0||duration>1440)return {ok:false,reason:'Falta una duración de visita válida.'};
  if(p.horarios.ultimoIngreso&&minutes(time)>minutes(p.horarios.ultimoIngreso))return {ok:false,reason:'Llegada posterior al último ingreso.'};
  const arrival=availability(p,date,time,h,scope);if(arrival.state!=='open')return {ok:false,reason:arrival.detail};
  for(let i=0;i<Math.ceil(duration);i++){
    const total=minutes(time)+i, day=addDays(date,Math.floor(total/1440));
    const hm=`${String(Math.floor(total%1440/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
    const a=availability(p,day,hm,h,scope,true);if(a.state!=='open')return {ok:false,reason:a.detail};
  }
  return {ok:true,reason:'La ventana completa cabe en el horario publicado.'};
}
