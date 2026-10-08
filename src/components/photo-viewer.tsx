'use client';
import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,X,ZoomIn,ZoomOut} from 'lucide-react';
import type {Place} from '../domain/types';
import {imageURL} from '../domain/images';
import './photo-viewer.css';

export default function PhotoViewer({photos,label,index,onSelect,onClose}:{
  photos:Place['imagenes'];label:string;index:number|null;onSelect:(index:number)=>void;onClose:()=>void;
}){
  const dialog=useRef<HTMLDialogElement>(null);
  const viewport=useRef<HTMLDivElement>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const [zoomed,setZoomed]=useState(false);
  const open=index!==null;
  const photo=index===null?null:photos[index];
  const source=photo?.variantes?.filter(v=>imageURL(v.ruta)).sort((a,b)=>b.ancho-a.ancho)[0]?.ruta||photo?.ruta;
  useEffect(()=>{
    const el=dialog.current;if(!el||!open)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';el.showModal();closeButton.current?.focus();
    return()=>{el.close();document.body.style.overflow=previous;};
  },[open]);
  const select=(next:number)=>{setZoomed(false);viewport.current?.scrollTo(0,0);onSelect((next+photos.length)%photos.length);};
  const close=()=>{setZoomed(false);onClose();};
  return <dialog ref={dialog} className="photo-viewer" aria-label={label} onCancel={e=>{e.preventDefault();close();}}
    onClick={e=>{if(e.target===e.currentTarget)close();}}
    onKeyDown={e=>{
      if(index===null)return;
      if(e.key==='ArrowRight'&&!zoomed){e.preventDefault();select(index+1);}
      if(e.key==='ArrowLeft'&&!zoomed){e.preventDefault();select(index-1);}
    }}>
    {photo&&<>
      <div className="photo-viewer-tools">
        <button type="button" aria-label={zoomed?'Ajustar imagen':'Acercar imagen'} aria-pressed={zoomed} onClick={()=>setZoomed(!zoomed)}>{zoomed?<ZoomOut aria-hidden="true"/>:<ZoomIn aria-hidden="true"/>}</button>
        <button ref={closeButton} type="button" aria-label="Cerrar imagen" onClick={close}><X aria-hidden="true"/></button>
      </div>
      <div ref={viewport} className={`photo-viewer-viewport ${zoomed?'is-zoomed':''}`} onClick={e=>{if(e.target===e.currentTarget)close();}}>
        <img key={source} src={source} alt={photo.textoAlternativo} onClick={()=>setZoomed(!zoomed)} draggable={false}/>
      </div>
      {photos.length>1&&<div className="photo-viewer-navigation">
        <button type="button" aria-label="Foto anterior" onClick={()=>select(index!-1)}><ChevronLeft aria-hidden="true"/></button>
        <button type="button" aria-label="Foto siguiente" onClick={()=>select(index!+1)}><ChevronRight aria-hidden="true"/></button>
      </div>}
    </>}
  </dialog>;
}
