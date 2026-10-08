'use client';
import {useEffect,useState} from 'react';
import {useSearchParams} from 'next/navigation';

// La URL conserva la consulta. Su espejo inmediato permite que los controles
// respondan al clic mientras Next propaga el cambio a useSearchParams.
export function useListingQuery() {
  const current=useSearchParams(),serialized=current.toString();
  const [query,setQuery]=useState(serialized);
  useEffect(()=>{
    if(new URLSearchParams(window.location.search).toString()===serialized)setQuery(serialized);
  },[serialized]);
  function replace(path:string,patch:Record<string,string|null>) {
    const next=new URLSearchParams(window.location.search);
    for(const [key,value] of Object.entries(patch)) {
      if(value===null)next.delete(key);else next.set(key,value);
    }
    const updated=next.toString();
    setQuery(updated);
    window.history.replaceState(null,'',path+(updated?'?'+updated:''));
  }
  return {params:new URLSearchParams(query),replace};
}
