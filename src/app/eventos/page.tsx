import {Suspense} from 'react';
import Agenda from '../../features/events/agenda';
import {dataset,events} from '../../repositories/content';

export const metadata={title:'Eventos en Valdivia'};

export default function Page(){
  return <Suspense fallback={<p role="status">Cargando actividades…</p>}>
    <Agenda data={dataset} events={events()}/>
  </Suspense>;
}
