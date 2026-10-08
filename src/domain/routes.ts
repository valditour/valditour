import type {Dataset, Place, TourRoute} from './types.ts';
import {availability,visitFits} from './availability.ts';
import {reviewRouteLogistics} from './route-logistics.ts';
import {addDays,minutes,isCivilDate,isTime} from './time.ts';
export function confirmedPartner(p:Place,date:string):boolean {return p.afiliacionCamara.estado==='confirmado'&&!!p.afiliacionCamara.comprobadoEl&&p.afiliacionCamara.comprobadoEl<=date&&!!p.afiliacionCamara.vigenteHasta&&p.afiliacionCamara.vigenteHasta>=date&&p.afiliacionCamara.fuenteIds.length>0;}
export interface Preferences {interest:string;maxMinutes:number|null;mode:string;partner:boolean;date:string;time:string}
export function assessRoute(r:TourRoute,data:Dataset,p:Preferences):{viable:boolean;reason:string} {
  if(!isCivilDate(p.date)||!isTime(p.time))return {viable:false,reason:'Selecciona una fecha y hora válidas.'};
  if(p.partner&&!r.paradas.some(s=>{const place=data.lugares.find(x=>x.id===s.lugarId);return place&&confirmedPartner(place,p.date);}))return {viable:false,reason:'No hay una parada con afiliación vigente comprobada.'};
  if(r.modoPrincipal!==p.mode)return {viable:false,reason:'El medio de desplazamiento no coincide.'};
  if(r.editorial.estadoPublicacion!=='publicado')return {viable:false,reason:'Falta confirmar accesos, horarios y logística para recomendar el recorrido.'};
  const logistics=reviewRouteLogistics(r,data,true);
  if(logistics.errors.length||logistics.pending.length)return {viable:false,reason:logistics.errors[0]||logistics.pending[0]};
  if(p.maxMinutes!==null&&r.tiempo.totalMin!>p.maxMinutes)return {viable:false,reason:'El recorrido supera el tiempo disponible.'};
  let arrival=minutes(p.time);
  const allowance=r.tiempo.pausasMin!+r.tiempo.margenMin!;
  const moment=(total:number)=>({date:addDays(p.date,Math.floor(total/1440)),time:`${String(Math.floor(total%1440/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`});
  const validTrip=(trip:import('./types.ts').Trip,from:number,to:number)=>trip.consultadoEl<=moment(from).date&&trip.revisarAntesDe>=moment(to).date;
  for(let i=0;i<r.paradas.length;i++){
    const stop=r.paradas[i], place=data.lugares.find(x=>x.id===stop.lugarId);
    if(!place||place.editorial.estadoPublicacion!=='publicado')return {viable:false,reason:'Una parada no está disponible para publicación.'};
    const leg=logistics.legs.find(l=>l.beforeStop===i);
    if(leg){if(!validTrip(leg.trip,arrival,arrival+allowance+leg.trip.duracionMin))return {viable:false,reason:'La conexión requiere una revisión para la fecha y hora de esta visita.'};arrival+=leg.trip.duracionMin;}
    const day=addDays(p.date,Math.floor(arrival/1440));const hm=`${String(Math.floor(arrival%1440/60)).padStart(2,'0')}:${String(Math.floor(arrival%60)).padStart(2,'0')}`;
    const latest=moment(arrival+allowance);
    const entry=availability(place,latest.date,latest.time,data.feriados,stop.alcanceVisita);
    if(entry.state!=='open')return {viable:false,reason:`${place.nombre}: las pausas y el margen pueden superar el horario o último ingreso.`};
    const fit=visitFits(place,day,hm,stop.visitaMin!+allowance,data.feriados,stop.alcanceVisita);if(!fit.ok)return {viable:false,reason:`${place.nombre}: ${fit.reason}`};arrival+=stop.visitaMin!;
  }
  if(logistics.returnTrip&&!validTrip(logistics.returnTrip,arrival,arrival+allowance+logistics.returnTrip.duracionMin))return {viable:false,reason:'Falta comprobar la vigencia del regreso hasta el fin del recorrido.'};
  return {viable:true,reason:'Coincide con tus opciones y los datos revisados.'};
}
export function thematicRoutes(routes:TourRoute[],places:Place[],interest:string):TourRoute[]{return routes.filter(r=>interest==='todo'||r.paradas.some(s=>places.find(p=>p.id===s.lugarId)?.categoria===interest));}
