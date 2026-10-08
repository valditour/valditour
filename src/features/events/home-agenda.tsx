'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import type {TourEvent} from '../../domain/types';
import {upcomingEvents} from '../../domain/events';
import {localNow} from '../../domain/time';
import {EventCard} from '../../components/ui';

export default function HomeAgenda({events}:{events:TourEvent[]}){
  const [now,setNow]=useState<ReturnType<typeof localNow>|null>(null);
  useEffect(()=>{
    const update=()=>setNow(localNow());
    update();const timer=setInterval(update,60000);
    window.addEventListener('focus',update);
    return()=>{clearInterval(timer);window.removeEventListener('focus',update);};
  },[]);
  const list=now?upcomingEvents(events,now.date,now.time).slice(0,3):[];
  return <section className="home-section" aria-label="Agenda de Valdivia">
    <div className="section-heading"><div><h2>En la agenda de Valdivia.</h2><p>Próximas actividades anunciadas.</p></div><Link className="text-link" href="/eventos/">Ver agenda<ArrowRight size={18}/></Link></div>
    {!now?<p role="status">Consultando las próximas actividades…</p>:list.length?<div className="event-list">{list.map(event=><EventCard key={event.id} event={event}/>)}</div>:<p>No hay próximas actividades anunciadas en esta selección. Puedes consultar el historial en la agenda.</p>}
  </section>;
}
