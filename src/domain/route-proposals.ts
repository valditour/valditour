import type {Dataset,TourRoute} from './types.ts';
import {availabilityOnDate} from './availability.ts';
import {confirmedPartner,thematicRoutes} from './routes.ts';
import {reviewRouteEstimate} from './route-estimate.ts';
import {reviewRouteLogistics} from './route-logistics.ts';
import {isCivilDate} from './time.ts';

export interface ProposalPreferences {interest:string;maxMinutes:number|null;mode:string;partner:boolean;date:string}
export interface ProposalMatch {matches:boolean;reason:string;totalMinutes:number|null;confirmPlaceIds:string[]}

export function proposalMinutes(route:TourRoute,data:Dataset):number|null {
  const logistics=reviewRouteLogistics(route,data);
  if(logistics.errors.length)return null;
  if(route.tiempo.totalMin!==null)return logistics.pending.length?null:route.tiempo.totalMin;
  if(!route.estimacionEditorial||reviewRouteEstimate(route,data).length)return null;
  return route.estimacionEditorial.totalMin+(route.incluyeRegreso?route.estimacionEditorial.regreso.minutos:0);
}

// Filtra propuestas por duración y fecha, sin calcular una hora de salida ni viabilidad.
export function matchRouteProposal(route:TourRoute,data:Dataset,p:ProposalPreferences):ProposalMatch {
  const totalMinutes=proposalMinutes(route,data),confirmPlaceIds:string[]=[];
  const result=(matches:boolean,reason:string):ProposalMatch=>({matches,reason,totalMinutes,confirmPlaceIds});
  if(!isCivilDate(p.date))return result(false,'Elige una fecha válida.');
  if(route.editorial.estadoPublicacion==='retirado')return result(false,'La propuesta fue retirada.');
  if(!thematicRoutes([route],data.lugares,p.interest).length)return result(false,'El interés no coincide.');
  if(route.modoPrincipal!==p.mode)return result(false,'El medio de desplazamiento no coincide.');
  if(p.partner&&!route.paradas.some(s=>{const place=data.lugares.find(x=>x.id===s.lugarId);return place&&confirmedPartner(place,p.date);}))return result(false,'No hay un comercio asociado con afiliación vigente comprobada.');
  if(totalMinutes===null)return result(false,'Falta una duración coherente con fuentes para filtrar esta propuesta.');
  if(p.maxMinutes!==null&&(!Number.isFinite(p.maxMinutes)||p.maxMinutes<=0||totalMinutes>p.maxMinutes))return result(false,'El recorrido supera el tiempo disponible.');
  for(const stop of route.paradas){
    const place=data.lugares.find(x=>x.id===stop.lugarId);
    if(!place||place.editorial.estadoPublicacion==='retirado')return result(false,'Una parada no está disponible.');
    const day=availabilityOnDate(place,p.date,data.feriados,stop.alcanceVisita);
    if(day.state==='closed')return result(false,`${place.nombre}: ${day.detail}`);
    if(day.state==='unknown')confirmPlaceIds.push(place.id);
  }
  return result(true,'Coincide con la duración, interés y medio elegidos.');
}

export function plannerTimeLimits(routes:TourRoute[],data:Dataset):number[] {
  const hours=[...new Set(routes.map(r=>proposalMinutes(r,data)).filter((n):n is number=>n!==null).map(n=>Math.ceil(n/60)))].sort((a,b)=>a-b);
  // Tres niveles: el más corto, el intermedio y el más largo del catálogo.
  return hours.length>3?[hours[0],hours[Math.floor((hours.length-1)/2)],hours.at(-1)!].map(h=>h*60):hours.map(h=>h*60);
}
