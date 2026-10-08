import type { TourEvent } from './types.ts';
import { formatDate, isCivilDate } from './time.ts';
export function upcomingEvents(events:TourEvent[],date:string,time:string):TourEvent[] {
  return events.filter(event=>isUpcoming(event,date,time)).sort((a,b)=>(a.fecha.inicioFecha+(a.fecha.inicioHora||'')).localeCompare(b.fecha.inicioFecha+(b.fecha.inicioHora||'')));
}
export function isUpcoming(e:TourEvent,date:string,time:string):boolean {
  if(['cancelado','finalizado'].includes(e.estadoEvento)||!isCivilDate(date))return false;
  const end=e.fecha.finFecha||e.fecha.inicioFecha;
  if(end<date)return false;
  if(end===date&&e.fecha.finHora&&e.fecha.finHora<=time)return false;
  return true;
}
export function eventWhen(e:TourEvent):string {
  const start=formatDate(e.fecha.inicioFecha,true);
  const end=e.fecha.finFecha&&e.fecha.finFecha!==e.fecha.inicioFecha?` al ${formatDate(e.fecha.finFecha,true)}`:'';
  const multiple=e.horariosPublicados&&e.horariosPublicados.length>1;
  return `${start}${end}${multiple?' · Horarios según categoría':e.fecha.inicioHora?` · ${e.fecha.inicioHora}`:' · Horario por confirmar'}`;
}
