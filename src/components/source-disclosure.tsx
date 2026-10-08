'use client';
import {useEffect,useRef} from 'react';
import type {ReactNode} from 'react';

export default function SourceDisclosure({children}:{children:ReactNode}){
  const ref=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    let previous:boolean|null=null;
    const before=()=>{if(ref.current&&previous===null){previous=ref.current.open;ref.current.open=true;}};
    const after=()=>{if(ref.current&&previous!==null){ref.current.open=previous;previous=null;}};
    window.addEventListener('beforeprint',before);window.addEventListener('afterprint',after);
    return()=>{window.removeEventListener('beforeprint',before);window.removeEventListener('afterprint',after);};
  },[]);
  return <details className="source-details" ref={ref}>{children}</details>;
}
