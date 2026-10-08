'use client';
import {useEffect,useState} from 'react';

export default function CorrectionEmail({email,subject,version}:{email:string;subject:string;version:string}) {
  const [pageURL,setPageURL]=useState('');
  useEffect(()=>{setPageURL(window.location.origin+window.location.pathname);},[subject,version]);
  const body=[`Ficha: ${subject}`,...(pageURL?[`Enlace: ${pageURL}`]:[]),`Versión del contenido: ${version}`,'','Dato incorrecto:','Corrección sugerida:','Fuente o referencia (si tienes):'].join('\r\n');
  const recipient=encodeURIComponent(email).replace('%40','@');
  const href=`mailto:${recipient}?subject=${encodeURIComponent('Corrección Valditour: '+subject)}&body=${encodeURIComponent(body)}`;
  return <div className="correction-contact">
    <p><a className="text-link" href={href}>Informar un dato incorrecto</a></p>
  </div>;
}
