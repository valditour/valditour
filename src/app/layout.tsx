import type {Metadata} from 'next';import Link from 'next/link';import type {ReactNode} from 'react';
import {Navigation} from '../components/navigation';import {PreferencesProvider} from '../components/preferences';import './globals.css';
import InfoCard from '../components/info-card';
import BrandWordmark from '../components/brand-wordmark';
export const metadata: Metadata = {
  title: {
    default: 'Valditour · Tu próximo paseo',
    template: '%s · Valditour',
  },
  description:
    'Descubre lugares, sabores, eventos y propuestas de recorrido de Valdivia y sus alrededores.',
  verification: {
    google: '9srbZq5lDJF8Varp6QXjRtWLoxyZq-ZZAYKUivZeMHc',
  },
  robots: {
    index: process.env.VALDITOUR_CONTENT_MODE === 'publicacion',
    follow: process.env.VALDITOUR_CONTENT_MODE === 'publicacion',
  },
};
export default function Layout({children}:{children:ReactNode}){return <html lang="es"><body><PreferencesProvider><a href="#contenido" className="skip-link">Saltar al contenido</a><Navigation/><main id="contenido" tabIndex={-1} className="main-container">{children}</main><footer className="site-footer"><div><div className="section-title"><Link href="/" className="brand" aria-label="Valditour"><BrandWordmark/></Link><InfoCard title="Sobre esta demostración"><p>Muestra informativa. No confirma reservas, apertura ni afiliaciones sin evidencia.</p><Link href="/informacion/">Conocer más sobre esta muestra</Link></InfoCard></div><p>Valdivia, su río y lo que viene después.</p></div><nav aria-label="Información de la muestra"><Link href="/informacion/">Sobre esta demostración</Link><Link href="/terminos/">Términos de uso</Link><Link href="/privacidad/">Privacidad y almacenamiento local</Link><Link href="/favoritos/">Mis favoritos</Link></nav></footer></PreferencesProvider></body></html>;}
