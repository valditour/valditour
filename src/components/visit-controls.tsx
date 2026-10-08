'use client';
import {useEffect,useId,useState} from 'react';
import {formatDate,isCivilDate,isTime,localNow} from '../domain/time';
export function useVisit(){
  const [moment,setMoment]=useState({date:'',time:''});
  return {...moment,setDate:(date:string)=>setMoment(m=>({...m,date})),setTime:(time:string)=>setMoment(m=>({...m,time}))};
}
export function VisitControls({date,time,setDate,setTime}:{date:string;time:string;setDate:(s:string)=>void;setTime:(s:string)=>void}){
  const valid=isCivilDate(date)&&isTime(time),noteId=useId();
  return <fieldset className="visit-controls"><legend>Cuándo quieres visitar</legend><label>Fecha<input type="date" required value={date} aria-describedby={noteId} aria-invalid={date!==''&&!isCivilDate(date)||undefined} onChange={e=>setDate(e.target.value)}/></label><label>Hora<input type="time" required value={time} aria-describedby={noteId} aria-invalid={time!==''&&!isTime(time)||undefined} onChange={e=>setTime(e.target.value)}/></label><span className="control-note" id={noteId}>{valid?`Consulta para tu visita · ${formatDate(date)} · ${time}`:'Ingresa una fecha y hora para consultar.'}<br/>Hora de Chile · America/Santiago</span></fieldset>;
}
export function VisitDateControl({date,setDate}:{date:string;setDate:(s:string)=>void}){
  const valid=isCivilDate(date),noteId=useId();
  return <fieldset className="visit-controls"><legend>Cuándo quieres visitar</legend><label>Fecha<input type="date" required value={date} aria-describedby={noteId} aria-invalid={date!==''&&!valid||undefined} onChange={e=>setDate(e.target.value)}/></label><span className="control-note" id={noteId}>{valid?`Fecha de visita · ${formatDate(date)}`:'Elige una fecha de visita.'}</span></fieldset>;
}
export function CurrentDate(){const [date,setDate]=useState<string|null>(null);useEffect(()=>{setDate(localNow().date);},[]);return <span>{date||'Consultar fecha de visita'}</span>;}
