'use client';
import Link from 'next/link';
export default function ErrorPage({reset}:{reset:()=>void}){return <section className="empty-state"><h1>No pudimos mostrar este contenido.</h1><p role="alert">Puedes reintentar o volver a explorar los lugares.</p><button className="button" onClick={reset}>Reintentar</button><Link className="button secondary" href="/explorar/">Volver a explorar</Link></section>;}
