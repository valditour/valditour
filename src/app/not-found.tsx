import Link from 'next/link';import {Compass} from 'lucide-react';
export default function NotFound(){return <section className="empty-state"><Compass size={42}/><h1>Este camino no está en la muestra.</h1><p>El enlace puede haber cambiado o la ficha ya no existe. Puedes volver al catálogo.</p><Link className="button" href="/explorar/">Explorar lugares</Link></section>;}
