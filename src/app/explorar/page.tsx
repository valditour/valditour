import {Suspense} from 'react';import Catalogue from '../../features/explore/catalogue';import {dataset,places} from '../../repositories/content';
export const metadata={title:'Explorar lugares'};
export default function Page(){return <Suspense fallback={<p role="status">Cargando lugares…</p>}><Catalogue data={dataset} places={places()}/></Suspense>;}
