import {describe,it,expect} from 'vitest';
import {dataset} from '../../src/repositories/content';
import {reviewRouteLogistics} from '../../src/domain/route-logistics';
import {assessRoute,type Preferences} from '../../src/domain/routes';
import {visitFits} from '../../src/domain/availability';
import {safeAgendaReturnPath} from '../../src/domain/storage';
import type {Dataset,Trip} from '../../src/domain/types';

// Datos sintéticos exclusivos de tests: no se publican ni describen rutas reales.
function fixture(){
  const data=structuredClone(dataset),route=data.rutas[0];
  const schedule=structuredClone(data.lugares.find(p=>p.id==='castillo-niebla')!.horarios);
  schedule.ultimoIngreso=null;schedule.excepciones=[];schedule.revisarAntesDe='2026-10-31';
  for(const stop of route.paradas){
    stop.visitaMin=20;stop.alcanceVisita='recinto';
    const place=data.lugares.find(p=>p.id===stop.lugarId)!;
    place.editorial.estadoPublicacion='publicado';place.horarios=structuredClone(schedule);
  }
  route.editorial.estadoPublicacion='publicado';route.incluyeRegreso=true;
  route.tiempo={visitasMin:80,trasladosMin:30,pausasMin:5,margenMin:5,regresoMin:15,totalMin:135};
  function trip(from:string,to:string,duration:number,id:string):Trip{return {id,origenLugarId:from,destinoLugarId:to,modo:'a_pie',duracionMin:duration,restricciones:[],transporteId:null,fuenteIds:['niebla'],consultadoEl:'2026-10-07',revisarAntesDe:'2026-10-31'};}
  data.trayectos=route.paradas.slice(1).map((s,i)=>trip(route.paradas[i].lugarId,s.lugarId,10,`fixture-leg-${i}`));
  data.trayectos.push(trip(route.paradas.at(-1)!.lugarId,route.origenLugarId,15,'fixture-return'));
  route.trayectoIds=data.trayectos.map(t=>t.id);
  const preferences:Preferences={interest:'todo',maxMinutes:135,mode:'a_pie',partner:false,date:'2026-10-13',time:'10:00'};
  return {data,route,preferences,trip};
}
const issues=(r:ReturnType<typeof reviewRouteLogistics>)=>[...r.errors,...r.pending].join(' ');

describe('Integridad común de visitas, conexiones y regreso',()=>{
  it('acepta la logística sintética completa con sumas correctas y regreso separado',()=>{
    const {data,route,preferences}=fixture();const review=reviewRouteLogistics(route,data,true);
    expect(review.errors).toEqual([]);expect(review.pending).toEqual([]);
    expect(assessRoute(route,data,preferences).viable).toBe(true);
  });
  it('rechaza conexiones invertidas aunque la cantidad y la duración coincidan',()=>{
    const {data,route,preferences}=fixture();const first=data.trayectos[0];
    [first.origenLugarId,first.destinoLugarId]=[first.destinoLugarId,first.origenLugarId];
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('Conexión dirigida');
    expect(assessRoute(route,data,preferences).viable).toBe(false);
  });
  it('no da por comprobado un regreso sin conexión',()=>{
    const {data,route}=fixture();route.trayectoIds=route.trayectoIds.filter(id=>id!=='fixture-return');
    expect(issues(reviewRouteLogistics(route,data,true))).toContain(`${route.paradas.at(-1)!.lugarId} → ${route.origenLugarId}`);
  });
  it('rechaza orígenes y transportes inexistentes',()=>{
    const {data,route}=fixture();route.origenLugarId='fixture-missing';data.trayectos[0].transporteId='fixture-missing';
    const review=issues(reviewRouteLogistics(route,data,true));expect(review).toContain('origen');expect(review).toContain('Transporte desconocido');
  });
  it('incluye la conexión inicial cuando el origen es distinto de la primera parada',()=>{
    const {data,route,preferences,trip}=fixture();const origin=data.lugares.find(p=>p.id==='parque-saval')!;origin.editorial.estadoPublicacion='publicado';
    route.origenLugarId=origin.id;data.trayectos.at(-1)!.destinoLugarId=origin.id;
    const initial=trip(origin.id,route.paradas[0].lugarId,12,'fixture-initial');data.trayectos.push(initial);route.trayectoIds.push(initial.id);
    route.tiempo.trasladosMin=42;route.tiempo.totalMin=147;preferences.maxMinutes=147;
    expect(reviewRouteLogistics(route,data,true).errors).toEqual([]);
    expect(assessRoute(route,data,preferences).viable).toBe(true);
  });
  it('rechaza paradas sin publicar y fuentes ausentes',()=>{
    const {data,route,preferences}=fixture();data.lugares.find(p=>p.id===route.paradas[1].lugarId)!.editorial.estadoPublicacion='borrador';data.trayectos[0].fuenteIds=[];
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('no está publicada');
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('Fuente de la conexión');
    expect(assessRoute(route,data,preferences).viable).toBe(false);
  });
  it('rechaza duraciones inválidas y vigencias invertidas',()=>{
    const {data,route}=fixture();data.trayectos[0].duracionMin=0;data.trayectos[1].revisarAntesDe='2026-10-06';
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('Duración inválida');
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('Vigencia incoherente');
  });
  it('rechaza dos conexiones elegidas para el mismo tramo',()=>{
    const {data,route}=fixture();const duplicate={...data.trayectos[0],id:'fixture-alternative'};data.trayectos.push(duplicate);route.trayectoIds.push(duplicate.id);
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('más de una conexión');
  });
  it('comprueba sumas de visitas y total por separado',()=>{
    const {data,route}=fixture();route.tiempo.visitasMin=85;route.tiempo.totalMin=140;
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('suma de las paradas');
    route.tiempo.visitasMin=80;expect(issues(reviewRouteLogistics(route,data,true))).toContain('El total no coincide');
  });
  it('no permite contar el regreso dentro de los traslados y otra vez por separado',()=>{
    const {data,route}=fixture();route.tiempo.trasladosMin=45;route.tiempo.totalMin=150;
    expect(issues(reviewRouteLogistics(route,data,true))).toContain('sin contar el regreso');
  });
  it('una ruta que no promete regreso registra cero y no añade un tramo de vuelta',()=>{
    const {data,route}=fixture();route.incluyeRegreso=false;route.trayectoIds.pop();route.tiempo.regresoMin=0;route.tiempo.totalMin=120;
    expect(reviewRouteLogistics(route,data,true).errors).toEqual([]);
    route.tiempo.regresoMin=15;expect(issues(reviewRouteLogistics(route,data,true))).toContain('sin regreso incluido');
  });
  it('las pausas y el margen pueden invalidar el último ingreso',()=>{
    const {data,route,preferences}=fixture();data.lugares.find(p=>p.id===route.paradas.at(-1)!.lugarId)!.horarios.ultimoIngreso='11:35';
    expect(assessRoute(route,data,preferences).reason).toContain('pausas');
  });
  it('un regreso vencido no confirma viabilidad',()=>{
    const {data,route,preferences}=fixture();data.trayectos.at(-1)!.revisarAntesDe='2026-10-12';
    expect(assessRoute(route,data,preferences).reason).toContain('vigencia del regreso');
  });
  it('comprueba la vigencia del regreso también al cruzar medianoche',()=>{
    const {data,route,preferences}=fixture();
    for(const stop of route.paradas){const p=data.lugares.find(p=>p.id===stop.lugarId)!;p.horarios.temporadas=[{id:'fixture-night',desdeMesDia:'01-01',hastaMesDia:'12-31',diasISO:[1,2,3,4,5,6,7],tramos:[{inicio:'22:00',fin:'03:00',finDiaSiguiente:true}],fuenteIds:['niebla']}];}
    preferences.time='23:45';data.trayectos.at(-1)!.revisarAntesDe='2026-10-13';
    expect(assessRoute(route,data,preferences).reason).toContain('vigencia del regreso');
  });
  it('una visita que ingresó a tiempo puede continuar después del último ingreso',()=>{
    const data:Dataset=structuredClone(dataset),place=data.lugares.find(p=>p.id==='museo-telecomunicaciones')!;
    expect(visitFits(place,'2026-10-13','17:00',45,data.feriados).ok).toBe(true);
    expect(visitFits(place,'2026-10-13','17:20',20,data.feriados).ok).toBe(false);
  });
  it('aplica restricciones del sendero que forma parte de la visita',()=>{
    const {data,route,preferences}=fixture();const place=data.lugares.find(p=>p.id===route.paradas[1].lugarId)!;route.paradas[1].alcanceVisita='sendero';
    place.horarios.excepciones.push({id:'fixture-path',fechaDesde:'2026-10-13',fechaHasta:'2026-10-13',mesDiaAnual:null,accion:'cerrado',motivo:'Cierre sintético de sendero',alcance:'sendero',tramos:[],fuenteIds:['niebla'],consultadoEl:'2026-10-07'});
    expect(assessRoute(route,data,preferences).viable).toBe(false);
  });
  it('el regreso a la agenda acepta únicamente su listado local',()=>{
    expect(safeAgendaReturnPath('/eventos/?desde=2026-10-19&zona=valdivia-urbana')).toContain('zona=');
    for(const bad of ['//evil.example/','https://evil.example/','/eventos/../explorar/','/eventos/\\evil'])expect(safeAgendaReturnPath(bad)).toBe('/eventos/');
  });
});
