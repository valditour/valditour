'use client';
import {useSearchParams} from 'next/navigation';
export default function VersionNotice({version}:{version:string}){const params=useSearchParams(),old=params.get('v');return old&&old!==version?<p className="notice">Esta propuesta cambió desde que se compartió el enlace. Revisa las paradas y condiciones de la versión actual.</p>:null;}
