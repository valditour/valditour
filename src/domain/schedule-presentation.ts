import type {Exception,Schedule,ScheduleRow,Season,Segment} from './types';
import {formatDate,isCivilDate} from './time';

const days=['','lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const capitalize=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
const hour=(s:string)=>s.replace(/^0/,'');
export function scheduleDays(ids:number[]):string {
  if(ids.length===7)return 'Todos los días';
  if(ids.length===1)return ({6:'Sábados',7:'Domingos'} as Record<number,string>)[ids[0]]||capitalize(days[ids[0]]);
  if(ids.length>2&&ids.every((d,i)=>!i||d===(ids[i-1]%7)+1))return `${capitalize(days[ids[0]])} a ${days[ids.at(-1)!]}`;
  return capitalize(ids.map(d=>days[d]).join(ids.length===2?' y ':', '));
}
export function scheduleHours(segments:Segment[]):string {
  return segments.map(t=>`${hour(t.inicio)} a ${hour(t.fin)} hrs.${t.finDiaSiguiente?' (día siguiente)':''}`).join(' / ');
}
export function seasonDate(s:Season):string {
  return `${formatDate(`2000-${s.desdeMesDia}`,true)} al ${formatDate(`2000-${s.hastaMesDia}`,true)}`;
}
function inSeason(s:Season,date:string):boolean {
  const md=date.slice(5);
  return s.desdeMesDia<=s.hastaMesDia?md>=s.desdeMesDia&&md<=s.hastaMesDia:md>=s.desdeMesDia||md<=s.hastaMesDia;
}
export function scheduleRows(schedule:Schedule,referenceDate:string):ScheduleRow[] {
  // Las filas editoriales no se convierten en reglas de disponibilidad.
  const seasons=isCivilDate(referenceDate)?schedule.temporadas.filter(s=>inSeason(s,referenceDate)):[];
  if(!seasons.length)return schedule.filasPublicadas?.length?schedule.filasPublicadas:[{etiqueta:'Horario',texto:'Por confirmar'}];
  const rows=seasons.map(s=>({etiqueta:s.etiquetaPublicada||scheduleDays(s.diasISO),texto:scheduleHours(s.tramos)}));
  const missing=[1,2,3,4,5,6,7].filter(d=>!seasons.some(s=>s.diasISO.includes(d)));
  if(missing.length)rows.push({etiqueta:scheduleDays(missing),texto:'Cerrado'});
  return rows;
}
export function exceptionDate(e:Exception):string {
  if(e.mesDiaAnual)return `${formatDate(`2000-${e.mesDiaAnual}`,true)} · cada año`;
  const format=(date:string)=>isCivilDate(date)?new Intl.DateTimeFormat('es-CL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(new Date(`${date}T12:00:00Z`)):'Fecha por confirmar';
  return `${format(e.fechaDesde||'')}${e.fechaHasta&&e.fechaHasta!==e.fechaDesde?` al ${format(e.fechaHasta)}`:''}`;
}
