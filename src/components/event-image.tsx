'use client';
import {useEffect,useRef,useState} from 'react';
import {ImageIcon} from 'lucide-react';
import type {TourEvent} from '../domain/types';
import {usableImage,imageSourceSet} from '../domain/images';

export default function EventImage({images,title}:{images:TourEvent['imagenes'];title:string}){
  const [failed,setFailed]=useState(false);
  const imageRef=useRef<HTMLImageElement>(null);
  useEffect(()=>{const image=imageRef.current;if(image?.complete&&!image.naturalWidth)setFailed(true);},[]);
  const photo=images.find(usableImage);
  const variant=photo?.variantes?.find(v=>v.ruta===photo.ruta);
  return <figure className="event-image">
    <div className={`event-image-frame${photo&&!failed?' has-image':''}`} style={photo&&!failed&&variant?{aspectRatio:`${variant.ancho} / ${variant.alto}`} : undefined}>
      {photo&&!failed?<img ref={imageRef} src={photo.ruta} srcSet={imageSourceSet(photo)} sizes="(max-width: 800px) calc(100vw - 40px), (max-width: 1440px) calc(60vw - 64px), 800px" alt={photo.textoAlternativo} width={variant?.ancho||800} height={variant?.alto||450} decoding="async" onError={()=>setFailed(true)}/>:<div className="event-image-placeholder" role="img" aria-label={`Imagen pendiente de ${title}`}><ImageIcon size={48} strokeWidth={1.5} aria-hidden="true"/><span>Imagen del evento</span><small>Imagen pendiente</small></div>}
    </div>
  </figure>;
}
