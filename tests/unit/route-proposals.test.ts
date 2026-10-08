import {describe,it,expect} from 'vitest';
import {dataset} from '../../src/repositories/content';
import {matchRouteProposal,plannerTimeLimits,proposalMinutes,type ProposalPreferences} from '../../src/domain/route-proposals';
import {assessRoute} from '../../src/domain/routes';

const preferences=(overrides:Partial<ProposalPreferences>={}):ProposalPreferences=>({interest:'todo',maxMinutes:null,mode:'a_pie',partner:false,date:'2026-10-13',...overrides});
const route=(id:string)=>dataset.rutas.find(r=>r.id===id)!;

describe('Selección de propuestas por duración y día, sin hora de inicio',()=>{
  it('ofrece tres límites acordes a las tres duraciones completas, redondeados hacia arriba',()=>{
    expect(plannerTimeLimits(dataset.rutas,dataset)).toEqual([240,300,420]);
    expect(dataset.rutas.map(r=>proposalMinutes(r,dataset))).toEqual([208,274,364]);
  });
  it('patrimonio y gastronomía muestran Centro, naturaleza muestra propuestas en vehículo',()=>{
    const center=dataset.rutas[0],nature=dataset.rutas[1],coast=dataset.rutas[2];
    for(const interest of ['patrimonio','gastronomia'])expect(matchRouteProposal(center,dataset,preferences({interest,maxMinutes:240})).matches).toBe(true);
    expect(matchRouteProposal(nature,dataset,preferences({interest:'naturaleza',mode:'vehiculo',maxMinutes:300})).matches).toBe(true);
    expect(matchRouteProposal(coast,dataset,preferences({interest:'patrimonio',mode:'vehiculo',maxMinutes:420})).matches).toBe(true);
    expect(matchRouteProposal(nature,dataset,preferences({interest:'gastronomia',mode:'vehiculo',maxMinutes:420})).matches).toBe(false);
  });
  it('compara el total con pausas y margen, sin redondear hacia abajo ni añadir un regreso excluido',()=>{
    const coast=dataset.rutas[2];
    expect(matchRouteProposal(coast,dataset,preferences({mode:'vehiculo',maxMinutes:360})).matches).toBe(false);
    expect(matchRouteProposal(coast,dataset,preferences({mode:'vehiculo',maxMinutes:364})).matches).toBe(true);
    const center=dataset.rutas[0];
    expect(matchRouteProposal(center,dataset,preferences({maxMinutes:207})).matches).toBe(false);
    expect(matchRouteProposal(center,dataset,preferences({maxMinutes:208})).matches).toBe(true);
  });
  it('abrir una hora más tarde en una parada no impide mostrar una propuesta para ese día',()=>{
    const data=structuredClone(dataset),r=data.rutas[0];
    for(const [i,stop] of r.paradas.entries()){
      const p=data.lugares.find(p=>p.id===stop.lugarId)!;
      p.horarios={...p.horarios,requiereConfirmacion:false,excepciones:[],temporadas:[{id:'fixture-hours',desdeMesDia:'01-01',hastaMesDia:'12-31',diasISO:[2],tramos:[{inicio:i===0?'09:00':'10:00',fin:'18:00',finDiaSiguiente:false}],fuenteIds:['niebla']}]};
    }
    expect(matchRouteProposal(r,data,preferences({maxMinutes:240})).matches).toBe(true);
  });
  it('un cierre diario conocido excluye una propuesta, una franja desconocida no inventa apertura',()=>{
    const center=dataset.rutas[0];
    expect(matchRouteProposal(center,dataset,preferences({date:'2026-10-19'})).reason).toContain('Museo de las Telecomunicaciones');
    const match=matchRouteProposal(center,dataset,preferences());
    expect(match.matches).toBe(true);expect(match.confirmPlaceIds).toContain('entrelagos');
  });
  it('no estoy seguro mantiene filtros de interés y medio, y los datos incoherentes se rechazan',()=>{
    expect(matchRouteProposal(dataset.rutas[2],dataset,preferences({mode:'vehiculo'})).matches).toBe(true);
    expect(matchRouteProposal(dataset.rutas[2],dataset,preferences()).matches).toBe(false);
    const data=structuredClone(dataset),r=data.rutas[0];r.estimacionEditorial!.totalMin++;
    expect(matchRouteProposal(r,data,preferences()).matches).toBe(false);
  });
  it('valida fecha y afiliación sin habilitar una ruta operativamente comprobada',()=>{
    const r=route('centro-patrimonio-sabores');
    expect(matchRouteProposal(r,dataset,preferences({date:'2026-02-30'})).matches).toBe(false);
    expect(matchRouteProposal(r,dataset,preferences({partner:true})).matches).toBe(false);
    expect(matchRouteProposal(r,dataset,preferences()).matches).toBe(true);
    expect(assessRoute(r,dataset,{...preferences(),time:'10:00'}).viable).toBe(false);
  });
});
