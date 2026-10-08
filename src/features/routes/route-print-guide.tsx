'use client';

import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Printer,X,Waves,Route,BookOpen} from 'lucide-react';
import type {Dataset,TourRoute,Place} from '../../domain/types';
import {durationText} from '../../domain/route-estimate';
import {formatDate,localNow} from '../../domain/time';
import {exceptionDate} from '../../domain/schedule-presentation';

type Personal={date:string;departure:string;notes:string};
const money=(n:number)=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(n);
function priceText(p:Place){if(!p.precios.length)return 'Precio por confirmar';const conditions=[...new Set(p.precios.map(x=>x.condiciones).filter(Boolean))];return p.precios.map(x=>`${x.grupo}: ${x.importe===null?'importe por confirmar':x.importe===0?'sin costo':money(x.importe)}${x.unidad==='persona'?' por persona':''}`).join(' · ')+(conditions.length?`. ${conditions.join(' ')}`:'');}

function GuidePages({route,data,personal,url,qr,generated}:{route:TourRoute;data:Dataset;personal:Personal;url:string;qr:string;generated:string}){
  const estimate=route.estimacionEditorial;
  const stops=[...route.paradas].sort((a,b)=>a.orden-b.orden).map(s=>({stop:s,place:data.lugares.find(p=>p.id===s.lugarId)!}));
  const name=(id:string)=>data.lugares.find(p=>p.id===id)?.nombre||id;
  const ids=new Set([...route.editorial.fuenteIds,...stops.flatMap(({place:p})=>[...p.editorial.fuenteIds,...p.horarios.fuenteIds,...p.horarios.excepciones.flatMap(e=>e.fuenteIds),...p.precios.flatMap(x=>x.fuenteIds),...p.acceso.fuenteIds,...p.ubicacion.fuenteIds]),...(estimate?[...estimate.visitas.flatMap(v=>v.fuenteIds),...estimate.conexiones.flatMap(c=>c.fuenteIds),...estimate.regreso.fuenteIds]:[])]);
  const sources=data.fuentes.filter(s=>ids.has(s.id));
  return <>
    <section className="guide-page">
      <header className="guide-brand"><span><Waves size={22}/> Valditour</span><small>Tu guía para llevar · 1 / 2</small></header>
      <p className="guide-eyebrow">Propuesta de paseo</p><h1>{route.nombre}</h1><p>{route.descripcion}</p>
      <div className="guide-summary"><strong>{route.modoPrincipal==='a_pie'?'A pie':'En vehículo'}</strong><strong>{estimate?`${durationText(estimate.totalMin)} aproximadas`:'Tiempo por confirmar'}</strong><span>{route.incluyeRegreso?'Incluye regreso':'Regreso no incluido'}</span></div>
      <p className="guide-chain"><Route size={16}/>{stops.map(({place},i)=>`${i+1}. ${place.nombre}`).join(' → ')}</p>
      {estimate&&<p className="guide-budget">Visitas {estimate.visitasMin} min · Traslados {estimate.trasladosMin} min · Pausas {estimate.pausasMin} min · Margen {estimate.margenMin} min. No incluye viaje desde tu alojamiento.</p>}
      <h2>Paradas y conexiones</h2>
      {stops.map(({stop,place:p},i)=>{const visit=estimate?.visitas.find(v=>v.lugarId===p.id);const connection=estimate?.conexiones.find(c=>c.origenLugarId===p.id);return <article className="guide-stop" key={p.id}>
        <h3><span>{i+1}</span>{p.nombre}<small>{visit?`${visit.minutos} min aprox.`:stop.visitaMin?`${stop.visitaMin} min`:'Duración por confirmar'}</small></h3>
        <p>{visit?.alcance||stop.alcanceVisita}</p>
        <p><b>Ubicación:</b> {p.ubicacion.referenciaPublicada}</p>
        <p><b>Horario:</b> {p.horarios.textoPublicado||'Por confirmar'}{!p.horarios.textoPublicado?.includes(p.horarios.ultimoIngreso||"--")&&p.horarios.ultimoIngreso&&` Último ingreso: ${p.horarios.ultimoIngreso}.`}</p>
        <p><b>Precio:</b> {priceText(p)}</p>
        {(p.acceso.indicaciones||p.acceso.condiciones.length>0)&&<p><b>Acceso:</b> {[p.acceso.indicaciones,...p.acceso.condiciones].filter(Boolean).join(' ')}</p>}
        {connection&&<p className="guide-transfer">→ Siguiente parada: {connection.minutos} min aprox. · {connection.distanciaKm} km · {connection.modo==='a_pie'?'a pie':'en vehículo'}.</p>}
      </article>;})}
      <div className="guide-bottom"><h2>Antes de salir</h2><p>□ Confirmar apertura, último ingreso y tarifas. □ Revisar clima, acceso y transporte. □ Preparar el regreso.</p><div className="guide-personal"><span><b>Fecha:</b> {personal.date?formatDate(personal.date):'________________'}</span><span><b>Salida prevista:</b> {personal.departure||'____________'}</span></div><p className="guide-notes"><b>Mis notas:</b> {personal.notes||'________________________________________________________________________________'}</p></div>
      <footer>Propuesta orientativa en revisión. No confirma apertura ni viabilidad del recorrido.</footer>
    </section>
    <section className="guide-page">
      <header className="guide-brand"><span><Waves size={22}/> Valditour</span><small>{route.nombre} · 2 / 2</small></header>
      <h2>Regreso y detalles para organizarte</h2>
      {estimate?<><p><b>{name(estimate.regreso.origenLugarId)} → {name(estimate.regreso.destinoLugarId)}</b>: {estimate.regreso.minutos} min aprox. · {estimate.regreso.distanciaKm} km. Con este regreso, reserva {durationText(estimate.totalMin+estimate.regreso.minutos)} en total.</p><p>{estimate.regreso.advertencia}</p><p className="guide-small">{estimate.limitaciones.join(' ')} {estimate.conexiones.map(c=>c.advertencia).filter(Boolean).join(' ')}</p></>:<p>Regreso y tiempos pendientes de confirmar.</p>}
      <div className="guide-reference-grid">{stops.map(({place:p})=><article key={p.id}><h3>{p.nombre}</h3><p>{p.contactoPublicado?[p.contactoPublicado.telefono,p.contactoPublicado.email,p.contactoPublicado.web].filter(Boolean).join(' · '):'Contacto publicado pendiente.'}</p>{p.horarios.excepciones.length>0&&<p><b>Fechas especiales:</b> {p.horarios.excepciones.map(e=>`${exceptionDate(e)}: ${e.accion==='cerrado'?'cerrado':e.motivo}`).join('; ')}.</p>}<p className="guide-small">{p.horarios.politicaFeriados.estado==='cierra'?'Cierra festivos.':p.horarios.politicaFeriados.estado==='cierra_irrenunciables'?'Cierra feriados irrenunciables.':'Feriados: confirmar con el recinto.'} {p.horarios.observaciones?.join(' ')}</p></article>)}</div>
      <h2 className="guide-sources-title"><BookOpen size={17}/> Fuentes consultadas</h2><p className="guide-small">Referencias de esta ruta y sus paradas. Cada enlace conserva su URL completa en el PDF.</p>
      <ol className="guide-sources">{sources.map(s=><li key={s.id}><a href={s.url}>{s.origen}</a><small>{new URL(s.url).hostname} · {formatDate(s.consultadaEl,true)} {s.consultadaEl.slice(0,4)}</small></li>)}</ol>
      <div className="guide-online">{qr&&<img src={qr} width="108" height="108" alt="QR del enlace a esta ruta"/>}<div><h3>Consulta la versión actual</h3><a href={url}>{url}</a><p className="guide-small">{url.includes('127.0.0.1')||url.includes('localhost')?'Muestra local: el enlace requiere el equipo que ejecuta Valditour.':'Escanea el QR para revisar la ficha y sus fuentes antes de salir.'}</p></div></div>
      <footer>Generada el {generated?formatDate(generated):'—'} · Contenido {data.versionContenido}. Horarios, precios y traslados pueden cambiar. Esta guía no es navegación en tiempo real ni confirma reservas.</footer>
    </section>
  </>;
}

export default function RoutePrintGuide({route,data}:{route:TourRoute;data:Dataset}){
  const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
  const [mounted,setMounted]=useState(false),[url,setURL]=useState(''),[qr,setQR]=useState(''),[generated,setGenerated]=useState('');
  const [personal,setPersonal]=useState<Personal>({date:'',departure:'',notes:''});
  const [error,setError]=useState('');
  useEffect(()=>{const link=new URL(window.location.pathname,window.location.origin);link.searchParams.set('v',data.versionContenido);setURL(link.href);setGenerated(localNow().date);setMounted(true);let active=true;import('qrcode').then(m=>m.toDataURL(link.href,{width:216,margin:4,errorCorrectionLevel:'M'})).then(value=>{if(active)setQR(value);}).catch(()=>{if(active)setError('No se pudo crear el QR. El enlace escrito sigue disponible.');});const updateDate=()=>setGenerated(localNow().date);window.addEventListener('beforeprint',updateDate);return()=>{active=false;window.removeEventListener('beforeprint',updateDate);};},[data.versionContenido]);
  const props={route,data,personal,url,qr,generated};
  const close=()=>{dialog.current?.close();trigger.current?.focus();};
  return <><button ref={trigger} className="button secondary" onClick={()=>dialog.current?.showModal()}><Printer size={18}/>Imprimir o guardar PDF</button>
    <dialog ref={dialog} className="guide-preview" aria-labelledby="guide-preview-title" onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===dialog.current)close();}}>
      <div className="guide-preview-toolbar"><h2 id="guide-preview-title">Vista previa de tu guía</h2><button className="button" onClick={()=>window.print()} disabled={!qr&&!error}><Printer size={18}/>Imprimir o guardar PDF</button><button className="icon-button" aria-label="Cerrar vista previa" onClick={close}><X/></button></div>
      <div className="guide-options"><p>Dos páginas · A4 o Carta · En la ventana de impresión puedes elegir «Guardar como PDF». Desactiva encabezados y pies del navegador.</p><label>Fecha del paseo<input type="date" value={personal.date} onChange={e=>setPersonal({...personal,date:e.target.value})}/></label><label>Salida prevista<input type="time" value={personal.departure} onChange={e=>setPersonal({...personal,departure:e.target.value})}/></label><label className="guide-notes-input">Mis notas (hasta 180 caracteres)<textarea maxLength={180} rows={2} value={personal.notes} onChange={e=>setPersonal({...personal,notes:e.target.value})}/></label><p role="status">{error}</p></div>
      <div className="guide-preview-pages"><GuidePages {...props}/></div>
    </dialog>
    {mounted&&createPortal(<div className="route-print-guide"><GuidePages {...props}/></div>,document.body)}
  </>;
}
