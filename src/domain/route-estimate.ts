import type {Dataset,TourRoute} from './types.ts';
import {isCivilDate} from './time.ts';

export function durationText(minutes:number):string {
  const hours=Math.floor(minutes/60),rest=minutes%60;
  return [hours?`${hours} h`:null,rest?`${rest} min`:null].filter(Boolean).join(' ')||'0 min';
}

// Las referencias cartográficas y presupuestos editoriales no habilitan recomendaciones.
export function reviewRouteEstimate(route:TourRoute,data:Dataset):string[] {
  const e=route.estimacionEditorial;
  if(!e)return [];
  const errors:string[]=[];
  if(route.origenLugarId!==route.paradas[0]?.lugarId)errors.push('La estimación debe empezar en la primera parada.');
  if(!isCivilDate(e.consultadoEl))errors.push('Fecha de consulta de estimación inválida.');
  if(e.visitas.length!==route.paradas.length||e.visitas.some((v,i)=>v.lugarId!==route.paradas[i]?.lugarId))errors.push('Las visitas estimadas no corresponden al orden de las paradas.');
  if(e.conexiones.length!==route.paradas.length-1||e.conexiones.some((c,i)=>c.origenLugarId!==route.paradas[i]?.lugarId||c.destinoLugarId!==route.paradas[i+1]?.lugarId||c.modo!==route.modoPrincipal))errors.push('Las conexiones estimadas no corresponden al orden o medio de la ruta.');
  if(e.regreso.origenLugarId!==route.paradas.at(-1)?.lugarId||e.regreso.destinoLugarId!==route.origenLugarId||e.regreso.modo!==route.modoPrincipal)errors.push('El regreso estimado no corresponde al origen o medio de la ruta.');
  const values=[...e.visitas.map(v=>v.minutos),...e.conexiones.map(c=>c.minutos),e.regreso.minutos,e.visitasMin,e.trasladosMin,e.pausasMin,e.margenMin,e.totalMin];
  if(values.some(n=>!Number.isInteger(n)||n<0)||e.visitas.some(v=>v.minutos===0)||e.conexiones.some(c=>c.minutos===0)||e.regreso.minutos===0)errors.push('Los tiempos estimados deben ser minutos enteros positivos; pausas y margen pueden ser cero.');
  if(e.visitas.reduce((n,v)=>n+v.minutos,0)!==e.visitasMin||e.conexiones.reduce((n,c)=>n+c.minutos,0)!==e.trasladosMin||e.visitasMin+e.trasladosMin+e.pausasMin+e.margenMin!==e.totalMin)errors.push('La suma de la estimación editorial es incoherente.');
  for(const item of [...e.visitas,...e.conexiones,e.regreso])if(!item.fuenteIds.length||item.fuenteIds.some(id=>!data.fuentes.some(s=>s.id===id)))errors.push('Fuente ausente en la estimación editorial.');
  return errors;
}
