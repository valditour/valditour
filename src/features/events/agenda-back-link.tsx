'use client';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {ArrowLeft} from 'lucide-react';
import {safeAgendaReturnPath} from '../../domain/storage';

export default function AgendaBackLink(){const params=useSearchParams();return <Link className="back-link" href={safeAgendaReturnPath(params.get('volver'))}><ArrowLeft size={18}/>Volver a la agenda</Link>;}
