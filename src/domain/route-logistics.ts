import type {Dataset,TourRoute,Trip} from './types.ts';
import {isCivilDate} from './time.ts';

export interface RouteLogistics {
  errors:string[];
  pending:string[];
  legs:{beforeStop:number;trip:Trip}[];
  returnTrip:Trip|null;
}

// La misma integridad logística sirve al validador editorial y al asistente.
// Los borradores pueden estar incompletos; los valores presentes deben ser coherentes.
export function reviewRouteLogistics(route:TourRoute,data:Dataset,requirePublished=false):RouteLogistics {
  const result:RouteLogistics={errors:[],pending:[],legs:[],returnTrip:null};
  const {errors,pending}=result;
  const stops=route.paradas;
  if(stops.length<3||stops.some((s,i)=>s.orden!==i+1)||new Set(stops.map(s=>s.lugarId)).size!==stops.length)errors.push('Las paradas deben ser únicas, consecutivas y al menos tres.');
  const origin=data.lugares.find(p=>p.id===route.origenLugarId);
  if(!origin)errors.push('El origen de la ruta no existe.');
  else if(requirePublished&&origin.editorial.estadoPublicacion!=='publicado')pending.push('El origen no está publicado.');
  for(const stop of stops){
    const place=data.lugares.find(p=>p.id===stop.lugarId);
    if(!place)errors.push(`La parada ${stop.lugarId} no existe.`);
    else if(requirePublished&&place.editorial.estadoPublicacion!=='publicado')pending.push(`La parada ${place.nombre} no está publicada.`);
    if(stop.visitaMin===null)pending.push(`Tiempo de visita de ${stop.lugarId} pendiente.`);
    else if(!Number.isInteger(stop.visitaMin)||stop.visitaMin<=0||stop.visitaMin>1440)errors.push(`Tiempo de visita inválido en ${stop.lugarId}. Usa minutos enteros de 1 a 1440.`);
    if(stop.alcanceVisita==='por_confirmar')pending.push(`Alcance de visita de ${stop.lugarId} pendiente.`);
  }
  if(new Set(route.trayectoIds).size!==route.trayectoIds.length)errors.push('Hay conexiones repetidas en la ruta.');
  const trips=route.trayectoIds.flatMap(id=>{
    const trip=data.trayectos.find(t=>t.id===id);
    if(!trip){errors.push(`La conexión ${id} no existe.`);return [];}
    if(!Number.isInteger(trip.duracionMin)||trip.duracionMin<=0)errors.push(`Duración inválida en ${id}. Usa minutos enteros positivos.`);
    if(!data.lugares.some(p=>p.id===trip.origenLugarId)||!data.lugares.some(p=>p.id===trip.destinoLugarId))errors.push(`Extremos desconocidos en ${id}.`);
    if(trip.modo!==route.modoPrincipal)errors.push(`El medio de la conexión ${id} no coincide con la ruta.`);
    if(!trip.fuenteIds.length||trip.fuenteIds.some(source=>!data.fuentes.some(s=>s.id===source)))pending.push(`Fuente de la conexión ${id} pendiente.`);
    if(!isCivilDate(trip.consultadoEl)||!isCivilDate(trip.revisarAntesDe)||trip.consultadoEl>trip.revisarAntesDe)errors.push(`Vigencia incoherente en ${id}.`);
    if(trip.transporteId&&!data.transportes.some(t=>t.id===trip.transporteId))errors.push(`Transporte desconocido en ${id}.`);
    return [trip];
  });
  const used=new Set<string>();
  function connection(from:string,to:string):Trip|null {
    const candidates=trips.filter(t=>t.origenLugarId===from&&t.destinoLugarId===to&&t.modo===route.modoPrincipal);
    if(!candidates.length){pending.push(`Conexión dirigida ${from} → ${to} pendiente.`);return null;}
    if(candidates.length>1){errors.push(`Hay más de una conexión elegida para ${from} → ${to}.`);return null;}
    used.add(candidates[0].id);return candidates[0];
  }
  for(let i=0;i<stops.length;i++){
    const from=i?stops[i-1].lugarId:route.origenLugarId;
    if(from===stops[i].lugarId)continue;
    const trip=connection(from,stops[i].lugarId);
    if(trip)result.legs.push({beforeStop:i,trip});
  }
  const last=stops.at(-1);
  if(route.incluyeRegreso&&last&&last.lugarId!==route.origenLugarId)result.returnTrip=connection(last.lugarId,route.origenLugarId);
  for(const trip of trips)if(!used.has(trip.id))errors.push(`La conexión ${trip.id} no corresponde al orden ni al regreso de esta ruta.`);
  for(const [key,value] of Object.entries(route.tiempo)){
    if(value===null)pending.push(`Tiempo ${key} pendiente.`);
    else if(!Number.isInteger(value)||value<0||(key==='totalMin'&&value===0))errors.push(`Tiempo ${key} inválido.`);
  }
  if(!route.incluyeRegreso&&route.tiempo.regresoMin!==null&&route.tiempo.regresoMin!==0)errors.push('Una ruta sin regreso incluido debe registrar regresoMin igual a cero.');
  if(stops.every(s=>s.visitaMin!==null)&&route.tiempo.visitasMin!==null&&stops.reduce((sum,s)=>sum+s.visitaMin!,0)!==route.tiempo.visitasMin)errors.push('El tiempo de visitas no coincide con la suma de las paradas.');
  const requiredLegs=stops.filter((s,i)=>(i?stops[i-1].lugarId:route.origenLugarId)!==s.lugarId).length;
  if(result.legs.length===requiredLegs&&route.tiempo.trasladosMin!==null&&result.legs.reduce((sum,l)=>sum+l.trip.duracionMin,0)!==route.tiempo.trasladosMin)errors.push('El tiempo de traslados no coincide con las conexiones dirigidas, sin contar el regreso.');
  const returnKnown=!route.incluyeRegreso||last?.lugarId===route.origenLugarId||result.returnTrip;
  if(returnKnown&&route.tiempo.regresoMin!==null&&(result.returnTrip?.duracionMin||0)!==route.tiempo.regresoMin)errors.push('El tiempo de regreso no coincide con su conexión dirigida.');
  const components=[route.tiempo.visitasMin,route.tiempo.trasladosMin,route.tiempo.pausasMin,route.tiempo.margenMin,route.tiempo.regresoMin];
  if(components.every(t=>t!==null)&&route.tiempo.totalMin!==null&&components.reduce<number>((sum,t)=>sum+t!,0)!==route.tiempo.totalMin)errors.push('El total no coincide con visitas, traslados, pausas, margen y regreso.');
  return result;
}
