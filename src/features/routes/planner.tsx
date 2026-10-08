'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowLeft,ArrowRight,Check,Route} from 'lucide-react';
import type {Dataset,TourRoute} from '../../domain/types';
import {matchRouteProposal,plannerTimeLimits} from '../../domain/route-proposals';
import {thematicRoutes} from '../../domain/routes';
import {categoryNames,RouteCard} from '../../components/ui';
import {VisitDateControl} from '../../components/visit-controls';
import InfoCard from '../../components/info-card';

export default function Planner({data,routes}:{data:Dataset;routes:TourRoute[]}){
  const [step,setStep]=useState(1),[interest,setInterest]=useState('todo'),[limit,setLimit]=useState('');
  const [mode,setMode]=useState('a_pie'),[partner,setPartner]=useState(false),[result,setResult]=useState(false);
  const [date,setDate]=useState(''),title=useRef<HTMLHeadingElement>(null);
  const limits=plannerTimeLimits(routes,data);
  const candidates=thematicRoutes(routes,data.lugares,interest).filter(r=>r.modoPrincipal===mode);
  const evaluated=candidates.map(route=>({route,match:matchRouteProposal(route,data,{interest,maxMinutes:limit?Number(limit):null,mode,partner,date})}));
  const matches=evaluated.filter(x=>x.match.matches);
  function advance(next:number){setStep(next);setTimeout(()=>title.current?.focus(),0);}

  return <div className="planner">
    <Link className="back-link" href="/rutas/"><ArrowLeft size={18}/>Ver propuestas de ruta</Link>
    <h1>Un paseo a tu ritmo.</h1><p>Cuéntanos qué te interesa. Puedes cambiar tus opciones cuando quieras.</p>
    <ol className="stepper" aria-label="Pasos del asistente">{['Intereses','Tiempo','Visita'].map((text,i)=><li key={text} aria-current={!result&&step===i+1?'step':undefined}><span>{step>i+1?<Check size={15}/>:i+1}</span>{text}</li>)}</ol>
    {!result?<form className="planner-form" onSubmit={e=>{e.preventDefault();if(step<3)advance(step+1);else{setResult(true);setTimeout(()=>title.current?.focus(),0);}}}>
      <h2 tabIndex={-1} ref={title}>{step===1?'¿Qué te apetece descubrir?':step===2?'¿Cuánto tiempo tienes?':'¿Cómo será tu visita?'}</h2>
      {step===1?<fieldset className="choice-list"><legend className="sr-only">Interés principal</legend>{Object.entries({todo:'Un poco de todo',naturaleza:categoryNames.naturaleza,patrimonio:categoryNames.patrimonio,gastronomia:categoryNames.gastronomia}).map(([id,name])=><label className={interest===id?'selected':''} key={id}><input type="radio" name="interest" value={id} checked={interest===id} onChange={()=>setInterest(id)}/>{name}</label>)}</fieldset>:step===2?<>
        <p className="control-note">Tiempo total aproximado: visitas, traslados, pausas y margen. El regreso solo cuenta si la ruta lo incluye.</p>
        <fieldset className="choice-list"><legend className="sr-only">Tiempo disponible</legend>{[...limits.map(minutes=>[String(minutes),'Hasta '+minutes/60+' horas']),['','No estoy seguro']].map(([id,name])=><label className={limit===id?'selected':''} key={id}><input type="radio" name="limit" value={id} checked={limit===id} onChange={()=>setLimit(id)}/>{name}</label>)}</fieldset>
      </>:<>
        <fieldset className="choice-list"><legend>Medio de desplazamiento</legend>{[['a_pie','A pie'],['vehiculo','En vehículo']].map(([id,name])=><label className={mode===id?'selected':''} key={id}><input type="radio" name="mode" checked={mode===id} onChange={()=>setMode(id)}/>{name}</label>)}</fieldset>
        <VisitDateControl date={date} setDate={setDate}/>
        <label className="partner-option"><input type="checkbox" checked={partner} onChange={e=>setPartner(e.target.checked)}/><span><strong>Incluir comercio asociado</strong><small>Al menos una parada con afiliación vigente comprobada. El resto puede pertenecer al catálogo general.</small></span></label>
        <div className="section-title"><span>Comercio asociado</span><InfoCard title="Comercio asociado"><p>Todavía no hay afiliaciones confirmadas en esta muestra. Si no existe un socio compatible, puedes continuar sin esa condición.</p></InfoCard></div>
      </>}
      <div className="form-actions">{step>1&&<button className="button secondary" type="button" onClick={()=>advance(step-1)}><ArrowLeft size={18}/>Anterior</button>}<button className="button" type="submit">{step===3?'Ver resultado':'Continuar'}<ArrowRight size={18}/></button></div>
    </form>:<section className="planner-result">
      <h2 tabIndex={-1} ref={title}>{matches.length?'Estas propuestas coinciden con tus opciones.':partner?'No hay un comercio asociado compatible.':'No hay propuestas para estas opciones.'}</h2>
      <div className="section-title"><span>Detalles del resultado</span><InfoCard title={partner?'Afiliaciones pendientes':'Duración y fecha de visita'}><p>{partner?'La condición de comercio asociado exige una afiliación vigente comprobada.':'Las propuestas se filtran por interés, duración total aproximada y medio de desplazamiento. La fecha permite revisar cierres conocidos; no se exige una hora de inicio. Consulta las franjas de cada parada antes de salir.'}</p></InfoCard></div>
      {!matches.length&&<p>{partner?'Puedes continuar sin la condición de comercio asociado.':'Prueba otra fecha, más tiempo u otro medio de desplazamiento.'}</p>}
      {!matches.length&&!partner&&evaluated.length>0&&<ul>{evaluated.map(({route,match})=><li key={route.id}>{route.nombre}: {match.reason}</li>)}</ul>}
      <div className="form-actions"><button className="button secondary" onClick={()=>{setResult(false);advance(1);}}>Cambiar opciones</button>{partner&&<button className="button" onClick={()=>setPartner(false)}>Continuar sin comercio asociado</button>}</div>
      {matches.length>0&&<><h3>Propuestas para tu visita</h3><p className="control-note">Tiempos orientativos. Confirma los horarios y accesos antes de salir.</p>{matches.map(({route,match})=><div key={route.id}><RouteCard route={route}/>{match.confirmPlaceIds.length>0&&<p className="control-note">Horarios por confirmar para esa fecha: {match.confirmPlaceIds.map(id=>data.lugares.find(p=>p.id===id)!.nombre).join(', ')}.</p>}</div>)}</>}
      <Link className="text-link" href="/explorar/"><Route size={18}/>Explorar los lugares por separado</Link>
    </section>}
  </div>;
}
